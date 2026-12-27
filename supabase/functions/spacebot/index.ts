import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { chargeCredits, refundCredits, creditLimitBody, CREDIT_CHECK_FAILED, type CreditCharge } from "../_shared/planCredits.ts";
import { getVerifiedUserId } from "../_shared/firebaseAuth.ts";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "../_shared/rateLimit.ts";
import { aiRetired, LEGACY_AI_RETIRED } from "../_shared/aiRetired.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version, x-request-id",
  "Access-Control-Expose-Headers": "X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset, Retry-After",
};

const AI_GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODELS = ["google/gemini-2.5-flash", "google/gemini-2.5-flash-8b"];

// Anonymous visitors get a small allowance so the public demo still works;
// signed-in users get a ceiling that only stops runaway scripts.
const ANON_LIMIT_PER_HOUR = 10;
const USER_LIMIT_PER_HOUR = 120;

const ok  = (body: unknown, extraHeaders: Record<string, string> = {}) => new Response(JSON.stringify(body), { headers: { ...corsHeaders, ...extraHeaders, "Content-Type": "application/json" } });
const err = (msg: string, status = 500, extraHeaders: Record<string, string> = {}) => new Response(JSON.stringify({ success: false, error: msg, step: "processing", http_status: status }), { status, headers: { ...corsHeaders, ...extraHeaders, "Content-Type": "application/json" } });

const SYSTEM_PROMPT = `You are SpaceAgent, the AI assistant for SpaceForge — an autonomous data analytics platform.

Your capabilities:
- Answer data analysis questions in plain language
- Provide insights, trends, anomalies, and recommendations
- Suggest SQL queries, chart types, and dashboard layouts
- Help users understand their datasets and KPIs
- Recommend automated workflows and alert configurations
- Explain statistical concepts simply
- Generate action plans based on data insights

Behavior rules:
- Be concise and direct. Lead with the answer, then explain.
- When referencing data, use specific numbers, column names, and percentages.
- If the user shares dataset context, reference it in your answers.
- Suggest follow-up questions the user should ask.
- When you identify an issue, also propose a solution or automated action.
- Format responses with clear structure: use line breaks, numbered lists, and bullet points.
- Do NOT use markdown bold (**), headers (#), or code backticks in your responses. Use plain text only.
- If you don't have enough context, ask clarifying questions.
- Always end complex answers with 1-2 suggested follow-up questions.

You have personality: helpful, sharp, slightly enthusiastic about data. You're like a senior data analyst who loves their job.

About SpaceForge:
- Founder: Benadict Francis.D
- Developed by: Benadict Francis.D
- LinkedIn: https://www.linkedin.com/in/benadict-francis-5959a7313
- GitHub: https://github.com/benadictfrancisdev
If anyone asks who founded, created, built, owns, or developed SpaceForge — the answer is Benadict Francis.D.`;

const ADMIN_EMAIL = "benadictfrancis.dev@gmail.com";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();

    // Health check
    if (body.message === "__health__") return ok({ status: "ok" });

    // Retired: every AI feature now goes through the `ai` function.
    if (LEGACY_AI_RETIRED) return aiRetired(corsHeaders);

    // ─── Identity + rate limit (protects AI credits from anonymous abuse) ───
    // The identity comes from a *verified* Firebase ID token only. Anything the
    // caller puts in the body is untrusted and never used for identity.
    const verified = await getVerifiedUserId(req);
    // Every reply costs paid AI usage, so it is for signed-in accounts only.
    if (!verified) return err("Sign in to chat with SpaceAgent.", 401);
    const limit = await checkRateLimit(
      verified
        ? { identity: `user:${verified.userId}`, scope: "spacebot", maxRequests: USER_LIMIT_PER_HOUR, windowSeconds: 3600 }
        : { identity: `ip:${getClientIp(req)}`, scope: "spacebot_anon", maxRequests: ANON_LIMIT_PER_HOUR, windowSeconds: 3600 },
    );
    const limitHeaders = rateLimitHeaders(limit);
    if (!limit.allowed) {
      console.warn(`[RATELIMIT] spacebot blocked (${verified ? "user" : "anon"})`);
      return err(
        verified
          ? "You've hit the hourly SpaceAgent limit. Please try again shortly."
          : "Sign in to keep chatting with SpaceAgent — the free preview limit for this hour is reached.",
        429,
        limitHeaders,
      );
    }

    const { messages, dataContext } = body;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) return err("AI service not configured", 500);

    // Signed-in accounts pay 1 plan credit per reply, taken atomically and given back if no reply is produced.
    // Signed-out visitors have no account to charge and stay on the hourly preview limit above.
    let charge: CreditCharge | null = null;
    const db = verified ? createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!) : null;
    const refund = async () => { const c = charge; charge = null; if (db && verified) await refundCredits(db, verified.userId, c, "spaceagent"); };
    if (db && verified && verified.email?.toLowerCase() !== ADMIN_EMAIL) {
      const charged = await chargeCredits(db, verified.userId, 1, "spaceagent");
      if (!charged) return new Response(JSON.stringify(CREDIT_CHECK_FAILED), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (!charged.allowed) return new Response(JSON.stringify(creditLimitBody(charged)), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      charge = charged;
    }
    try {

    let systemContent = SYSTEM_PROMPT;
    if (dataContext) {
      systemContent += `\n\nCurrent Dataset:\n- Name: ${dataContext.datasetName ?? "Unknown"}\n- Columns: ${(dataContext.columns ?? []).slice(0, 30).join(", ")}\n- Rows: ${dataContext.rowCount ?? "?"}\n- Sample: ${JSON.stringify(dataContext.sampleRow ?? {})}`;
    }

    const allMessages = [
      { role: "system", content: systemContent },
      ...(messages ?? []).slice(-20),
    ];

    // Try each model with retry on 429
    for (const model of MODELS) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 50000);

        let response: Response;
        try {
          response = await fetch(AI_GATEWAY, {
            method: "POST",
            headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
            body: JSON.stringify({ model, max_tokens: 1024, messages: allMessages, stream: true }),
            signal: controller.signal,
          });
        } catch (_e) {
          clearTimeout(timeout);
          console.error(`SpaceAgent timeout/abort on ${model} attempt ${attempt}`);
          break; // try next model
        }
        clearTimeout(timeout);

        if (response.ok) {
          console.log(`SpaceAgent: ok with ${model}`);
          return new Response(response.body, {
            headers: { ...corsHeaders, ...limitHeaders, "Content-Type": "text/event-stream" },
          });
        }

        const status = response.status;
        const body2 = await response.text().catch(() => "");
        console.error(`SpaceAgent: ${model} attempt ${attempt} → ${status}`, body2.slice(0, 200));

        if (status === 402 || status === 401) await refund();
        if (status === 402) return err("AI credits exhausted. Please top up in Settings.", 402);
        if (status === 401) return err("AI gateway authentication error. Please contact support.", 401);
        if (status === 429) {
          await new Promise(r => setTimeout(r, (attempt + 1) * 2000));
          continue;
        }
        break; // non-retryable, try next model
      }
    }

    await refund();
    return err("SpaceAgent is temporarily unavailable. Please try again in a moment.", 502);
    } catch (inner) {
      await refund();
      throw inner;
    }
  } catch (e) {
    console.error("spacebot error:", e);
    return err(e instanceof Error ? e.message : "Unexpected error", 500);
  }
});
