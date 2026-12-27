import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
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
const CREDIT_COST = 1;
const ANON_LIMIT_PER_HOUR = 10;
const USER_LIMIT_PER_HOUR = 100;
const ADMIN_EMAILS = ["benadictfrancis.dev@gmail.com"];
const FUNCTION_VERSION = "2.0.0";
const FUNCTION_BOOTED_AT = Date.now();

// ─── Diagnostics: rolling in-memory invocation log ───
type InvocationLog = {
  ts: number;
  status: "ok" | "error" | "fallback";
  http_status: number;
  duration_ms: number;
  user_mode: "admin" | "authenticated" | "anonymous";
  model?: string;
  error?: string;
};
const RECENT_INVOCATIONS: InvocationLog[] = [];
const MAX_LOG = 50;
function recordInvocation(log: InvocationLog) {
  RECENT_INVOCATIONS.unshift(log);
  if (RECENT_INVOCATIONS.length > MAX_LOG) RECENT_INVOCATIONS.length = MAX_LOG;
}

// ─── Return the real HTTP status; the browser client normalises the body ───
function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  const payload = {
    ...body,
    ...(status !== 200 ? { http_status: status } : {}),
    ...(body.ok === undefined ? { ok: status < 400 } : {}),
  };
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, ...extraHeaders, "Content-Type": "application/json" },
  });
}

// Firebase ID-token verification lives in ../_shared/firebaseAuth.ts and now
// performs a real RS256 signature check against Google's published keys.


serve(async (req) => {
  const startTime = Date.now();

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // ─── Health endpoint: GET or ?health=1 ───
  const url = new URL(req.url);
  if (req.method === "GET" || url.searchParams.get("health") === "1") {
    const total = RECENT_INVOCATIONS.length;
    const errors = RECENT_INVOCATIONS.filter(l => l.status === "error").length;
    const avgLatency = total
      ? Math.round(RECENT_INVOCATIONS.reduce((a, l) => a + l.duration_ms, 0) / total)
      : 0;
    return new Response(JSON.stringify({
      ok: true,
      service: "predictive-forecast",
      version: FUNCTION_VERSION,
      uptime_seconds: Math.round((Date.now() - FUNCTION_BOOTED_AT) / 1000),
      timestamp: new Date().toISOString(),
      environment: (() => {
        const ready = !!Deno.env.get("LOVABLE_API_KEY") && !!Deno.env.get("SUPABASE_URL") && !!Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
        return { lovable_api_key: ready, supabase_url: ready, supabase_service_role: ready };
      })(),
      stats: {
        total_invocations: total,
        errors,
        success_rate: total ? Math.round(((total - errors) / total) * 100) : 100,
        avg_latency_ms: avgLatency,
      },
      recent: RECENT_INVOCATIONS.slice(0, 20),
    }, null, 2), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON body", code: "BAD_REQUEST" }, 400);
  }

  // ─── Self-test action ───
  if (body.action === "__ping" || body.action === "__health") {
    const elapsed = Date.now() - startTime;
    recordInvocation({ ts: Date.now(), status: "ok", http_status: 200, duration_ms: elapsed, user_mode: "anonymous" });
    return jsonResponse({
      ok: true,
      success: true,
      action: "__ping",
      version: FUNCTION_VERSION,
      roundtrip_ms: elapsed,
      environment_ready: !!Deno.env.get("LOVABLE_API_KEY") && !!Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
    });
  }

  // Plan credits: charged before the AI call, refunded on any failure after it.
  let creditCharge: CreditCharge | null = null;
  let creditUserId = "";
  const refundCharge = async () => {
    const charge = creditCharge;
    if (!charge) return;
    creditCharge = null;
    await refundCredits(createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!), creditUserId, charge, "predictive_forecast");
  };
  try {
    // ─── Auth: verified Firebase ID token only ───
    // Identity supplied in the request body is caller-controlled and is ignored:
    // trusting it allowed spending another account's credits and, via
    // `body.userEmail`, claiming the admin credit bypass.
    const verified = await getVerifiedUserId(req);
    let userId: string | undefined = verified?.userId;
    const userEmail = verified?.email ?? "";

    // Forecasts use paid AI, so they are for signed-in accounts only.
    if (!userId) {
      return jsonResponse({ ok: false, success: false, error: "Sign in to run forecasts.", code: "AUTH_REQUIRED" }, 401);
    }

    // ─── Rate limit before doing any AI work ───
    const rateLimit = await checkRateLimit(
      userId
        ? { identity: `user:${userId}`, scope: "predictive-forecast", maxRequests: USER_LIMIT_PER_HOUR, windowSeconds: 3600 }
        : { identity: `ip:${getClientIp(req)}`, scope: "predictive-forecast_anon", maxRequests: ANON_LIMIT_PER_HOUR, windowSeconds: 3600 },
    );
    if (!rateLimit.allowed) {
      console.warn(`[RATELIMIT] predictive-forecast blocked (${userId ? "user" : "anon"})`);
      return jsonResponse({
        ok: false,
        success: false,
        error: userId
          ? "Hourly forecast limit reached. Please try again shortly."
          : "Free preview limit reached for this hour. Sign in to run more forecasts.",
        code: "RATE_LIMITED",
        retry_after_seconds: rateLimit.retryAfterSeconds,
      }, 429, rateLimitHeaders(rateLimit));
    }

    // Anonymous mode — never hard-reject (public demo), but throttled above.
    let isAnonymous = false;
    if (!userId) {
      userId = `anon_${crypto.randomUUID()}`;
      isAnonymous = true;
      console.log("[AUTH] No verified user — proceeding in anonymous mode");
    }

    const isAdmin = !isAnonymous && ADMIN_EMAILS.includes(userEmail.toLowerCase());

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data, columns, datasetName, targetColumn, horizon, method } = body as {
      data?: unknown[]; columns?: string[]; datasetName?: string;
      targetColumn?: string; horizon?: string; method?: string;
    };

    if (!Array.isArray(data) || data.length === 0) {
      const elapsed = Date.now() - startTime;
      recordInvocation({ ts: Date.now(), status: "error", http_status: 400, duration_ms: elapsed, user_mode: isAnonymous ? "anonymous" : "authenticated", error: "empty_dataset" });
      return jsonResponse({
        ok: false,
        error: "Dataset is empty. Please upload data with at least 10 numeric rows.",
        code: "EMPTY_DATASET",
        confidence_score: 0,
      }, 400);
    }

    // Retired: every AI feature now goes through the `ai` function.
    if (LEGACY_AI_RETIRED) return aiRetired(corsHeaders);

    // ─── Credits: checked and deducted atomically before the AI call (skip admins and anonymous) ───
    if (!isAdmin && !isAnonymous) {
      const charge = await chargeCredits(supabase, userId, CREDIT_COST, "predictive_forecast");
      if (!charge || !charge.allowed) {
        const elapsed = Date.now() - startTime;
        recordInvocation({ ts: Date.now(), status: "error", http_status: charge ? 402 : 503, duration_ms: elapsed, user_mode: "authenticated", error: charge ? "insufficient_credits" : "credit_check_failed" });
        return jsonResponse({ ...(charge ? creditLimitBody(charge) : CREDIT_CHECK_FAILED), confidence_score: 0 }, charge ? 402 : 503);
      }
      creditCharge = charge; creditUserId = userId;
    } else if (isAdmin) {
      console.log(`[ADMIN] Bypassing credits for ${userEmail}`);
    }

    const sampleData = data.slice(0, 80) as Record<string, unknown>[];
    const cols = columns || Object.keys(sampleData[0] || {});
    const numericCols = cols.filter((col) => {
      const vals = sampleData.map((r) => Number(r[col])).filter((v) => !isNaN(v));
      return vals.length > sampleData.length * 0.4;
    });
    const target = targetColumn || numericCols[0] || cols[0];

    const systemPrompt = `You are SpaceForge forecasting engine. Return ONLY valid JSON, no markdown.
Rules: INR currency, confidence_score 0-100, plain text (no asterisks/backticks).
JSON structure:
{"confidence_score":N,"summary":"...","trend":{"direction":"up|down|stable","magnitude_percent":N,"description":"..."},"seasonality":{"detected":bool,"period":"...","description":"..."},"forecasts":[{"period":"...","predicted_value":N,"lower_bound":N,"upper_bound":N,"confidence_score":N}],"anomalies":[{"description":"...","severity":"high|medium|low","confidence_score":N}],"patterns":[{"type":"...","title":"...","description":"...","confidence_score":N}],"decomposition":{"trend_component":"...","seasonal_component":"...","residual_component":"..."},"recommendations":[{"action":"...","rationale":"...","expected_impact":"...","priority":"high|medium|low"}],"narrative":"..."}`;

    const colSummary = sampleData.length > 0
      ? numericCols.slice(0, 5).map((c) => {
          const vals = sampleData.map((r) => Number(r[c])).filter((v) => !isNaN(v));
          if (vals.length === 0) return `${c}: n/a`;
          return `${c}: min=${Math.min(...vals).toFixed(1)}, max=${Math.max(...vals).toFixed(1)}, avg=${(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)}`;
        }).join("; ")
      : "";

    const userPrompt = `Dataset:"${datasetName || "dataset"}" Target:"${target}" Horizon:${horizon || "next 3 periods"} Rows:${data.length} Cols:${cols.join(",")}
Stats: ${colSummary}
Sample(${sampleData.length} rows): ${JSON.stringify(sampleData)}`;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      await refundCharge();
      const elapsed = Date.now() - startTime;
      recordInvocation({ ts: Date.now(), status: "error", http_status: 500, duration_ms: elapsed, user_mode: isAnonymous ? "anonymous" : "authenticated", error: "missing_api_key" });
      return jsonResponse({
        ok: false,
        error: "AI service is not configured. Please contact support.",
        code: "AI_NOT_CONFIGURED",
        confidence_score: 0,
      }, 500);
    }

    const models = ["google/gemini-2.5-flash-lite", "google/gemini-2.5-flash"];
    let aiResponse: Response | null = null;
    let usedModel = "";

    for (const model of models) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          aiResponse = await fetch(AI_GATEWAY, {
            method: "POST",
            headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              model,
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt },
              ],
            }),
          });
          if (aiResponse.ok) { usedModel = model; break; }
          const status = aiResponse.status;
          await aiResponse.text();
          if (status === 429) {
            await new Promise(r => setTimeout(r, (attempt + 1) * 2000));
            continue;
          }
          break;
        } catch (fetchErr) {
          console.error(`Fetch error for ${model}:`, fetchErr);
          break;
        }
      }
      if (aiResponse?.ok) break;
    }

    if (!aiResponse || !aiResponse.ok) {
      await refundCharge();
      const elapsed = Date.now() - startTime;
      recordInvocation({ ts: Date.now(), status: "error", http_status: 502, duration_ms: elapsed, user_mode: isAnonymous ? "anonymous" : "authenticated", error: "ai_unavailable" });
      return jsonResponse({
        ok: false,
        error: "Forecast model is temporarily unavailable. Please retry in a moment.",
        code: "AI_UNAVAILABLE",
        confidence_score: 0,
      }, 502);
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "";
    const tokensUsed = aiData.usage?.total_tokens || 0;
    console.log(`[FORECAST] model=${usedModel} tokens=${tokensUsed}`);

    let parsed: Record<string, unknown>;
    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonStr = jsonMatch ? jsonMatch[1].trim() : content.trim();
      parsed = JSON.parse(jsonStr);
    } catch {
      parsed = { raw_response: content, parse_failed: true };
    }
    // Never invent a confidence value — leave it null when the model did not
    // provide a valid number so the UI can show confidence as unavailable.
    if (typeof parsed.confidence_score !== "number" || !isFinite(parsed.confidence_score)) {
      parsed.confidence_score = null;
    }

    // Credits were already deducted up front.
    const newBalance = creditCharge ? Math.max(0, creditCharge.limit - creditCharge.used) : 0;

    // Save forecast (non-blocking, only for authenticated)
    if (!isAnonymous) {
      const costInr = (tokensUsed / 1000) * 0.05;
      supabase.from("forecasts").insert({
        user_id: userId,
        dataset_name: datasetName || "unknown",
        target_column: target,
        forecast_horizon: horizon || "next_3_periods",
        method: method || "auto",
        current_value: sampleData[sampleData.length - 1]?.[target] ?? null,
        predicted_values: (parsed as any).forecasts || [],
        confidence_intervals: ((parsed as any).forecasts || []).map((f: any) => ({ lower: f.lower_bound, upper: f.upper_bound })),
        confidence_score: parsed.confidence_score as number,
        trend: (parsed as any).trend?.direction || "stable",
        change_percent: (parsed as any).trend?.magnitude_percent || 0,
        ai_narrative: (parsed as any).narrative || (parsed as any).summary || "",
        ai_recommendations: (parsed as any).recommendations || [],
        decomposition: (parsed as any).decomposition || {},
        anomalies_detected: (parsed as any).anomalies || [],
        patterns: (parsed as any).patterns || [],
        tokens_used: tokensUsed,
        cost_inr: costInr,
      }).then(() => {}, (e: unknown) => console.error("DB save error:", e));
    }

    const elapsed = Date.now() - startTime;
    recordInvocation({
      ts: Date.now(),
      status: "ok",
      http_status: 200,
      duration_ms: elapsed,
      user_mode: isAdmin ? "admin" : isAnonymous ? "anonymous" : "authenticated",
      model: usedModel,
    });

    const costInr = (tokensUsed / 1000) * 0.05;
    return jsonResponse({
      ok: true,
      success: true,
      ...parsed,
      credits_used: isAdmin || isAnonymous ? 0 : CREDIT_COST,
      credits_remaining: isAdmin ? 999999 : isAnonymous ? 0 : newBalance,
      tokens_used: tokensUsed,
      cost_inr: costInr,
    });

  } catch (e) {
    await refundCharge();
    const elapsed = Date.now() - startTime;
    const message = e instanceof Error ? e.message : "Unknown error";
    console.error("predictive-forecast error:", e);
    recordInvocation({ ts: Date.now(), status: "error", http_status: 500, duration_ms: elapsed, user_mode: "anonymous", error: message });
    return jsonResponse({
      ok: false,
      error: message,
      code: "INTERNAL_ERROR",
      confidence_score: 0,
    }, 500);
  }
});
