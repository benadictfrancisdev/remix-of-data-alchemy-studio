import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const AI_GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const CREDIT_COST = 1;
const ADMIN_EMAILS = ["benadictfrancis.dev@gmail.com"];

// Firebase token verification (same pattern as data-agent)
interface FirebaseTokenPayload { sub: string; email?: string; exp: number; iss: string; aud: string; }

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function verifyFirebaseIdToken(idToken: string): Promise<FirebaseTokenPayload> {
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("Invalid token format");
  const payload: FirebaseTokenPayload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1])));
  if (payload.exp * 1000 < Date.now()) throw new Error("Token expired");
  if (!payload.iss?.startsWith("https://securetoken.google.com/")) throw new Error("Invalid issuer");
  if (payload.aud !== "spaceforge-69fc6") throw new Error("Invalid audience");
  return payload;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authenticate via Firebase token
    const authHeader = req.headers.get("Authorization");
    let userId: string | undefined;
    let userEmail = "";

    if (authHeader?.startsWith("Bearer ")) {
      try {
        const firebasePayload = await verifyFirebaseIdToken(authHeader.substring(7));
        userId = firebasePayload.sub;
        userEmail = firebasePayload.email || "";
      } catch (authErr) {
        console.error("[AUTH] Firebase token verification failed:", authErr);
      }
    }

    const body = await req.json();

    // Fallback: accept userId from body (injected by patchSupabaseFunctions)
    if (!userId && body.userId) {
      userId = body.userId;
      userEmail = body.userEmail || "";
    }

    if (!userId) {
      return new Response(JSON.stringify({ success: false, error: "Authentication required", step: "auth" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isAdmin = ADMIN_EMAILS.includes(userEmail.toLowerCase());

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const body = await req.json();
    const { data, columns, datasetName, targetColumn, horizon, method } = body;

    if (!Array.isArray(data) || data.length === 0) {
      return new Response(JSON.stringify({ error: "Dataset is empty.", confidence_score: 0 }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Credit check (skip for admins)
    let currentBalance = 999999;
    if (!isAdmin) {
      const { data: creditRow } = await supabase
        .from("user_credits")
        .select("balance")
        .eq("user_id", userId)
        .maybeSingle();
      currentBalance = creditRow?.balance ?? 0;
      if (currentBalance < CREDIT_COST) {
        return new Response(JSON.stringify({
          error: `Insufficient credits. Need ${CREDIT_COST}, have ${currentBalance}.`,
          confidence_score: 0,
        }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    } else {
      console.log(`[ADMIN] Bypassing credits for ${userEmail}`);
    }

    // Minimal sample — reduce tokens
    const sampleData = data.slice(0, 80);
    const numericCols = columns.filter((col: string) => {
      const vals = sampleData.map((r: Record<string, unknown>) => Number(r[col])).filter((v: number) => !isNaN(v));
      return vals.length > sampleData.length * 0.4;
    });
    const target = targetColumn || numericCols[0] || columns[0];

    // Compact prompt — saves ~40% tokens vs old version
    const systemPrompt = `You are SpaceForge forecasting engine. Return ONLY valid JSON, no markdown.
Rules: INR currency, confidence_score 0-100, plain text (no asterisks/backticks).
JSON structure:
{"confidence_score":N,"summary":"...","trend":{"direction":"up|down|stable","magnitude_percent":N,"description":"..."},"seasonality":{"detected":bool,"period":"...","description":"..."},"forecasts":[{"period":"...","predicted_value":N,"lower_bound":N,"upper_bound":N,"confidence_score":N}],"anomalies":[{"description":"...","severity":"high|medium|low","confidence_score":N}],"patterns":[{"type":"...","title":"...","description":"...","confidence_score":N}],"decomposition":{"trend_component":"...","seasonal_component":"...","residual_component":"..."},"recommendations":[{"action":"...","rationale":"...","expected_impact":"...","priority":"high|medium|low"}],"narrative":"..."}`;

    const colSummary = sampleData.length > 0
      ? numericCols.slice(0, 5).map((c: string) => {
          const vals = sampleData.map((r: Record<string, unknown>) => Number(r[c])).filter((v: number) => !isNaN(v));
          return `${c}: min=${Math.min(...vals).toFixed(1)}, max=${Math.max(...vals).toFixed(1)}, avg=${(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)}`;
        }).join("; ")
      : "";

    const userPrompt = `Dataset:"${datasetName}" Target:"${target}" Horizon:${horizon || "next 3 periods"} Rows:${data.length} Cols:${columns.join(",")}
Stats: ${colSummary}
Sample(${sampleData.length} rows): ${JSON.stringify(sampleData)}`;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    // Use flash-lite first (cheapest), then flash as fallback
    const models = ["google/gemini-2.5-flash-lite", "google/gemini-2.5-flash"];
    let aiResponse: Response | null = null;
    let usedModel = "";

    for (const model of models) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          aiResponse = await fetch(AI_GATEWAY, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${LOVABLE_API_KEY}`,
              "Content-Type": "application/json",
            },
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
          await aiResponse.text(); // consume body

          if (status === 429) {
            await new Promise(r => setTimeout(r, (attempt + 1) * 2000));
            continue;
          }
          break; // non-retryable for this model
        } catch (fetchErr) {
          console.error(`Fetch error for ${model}:`, fetchErr);
          break;
        }
      }
      if (aiResponse?.ok) break;
    }

    if (!aiResponse || !aiResponse.ok) {
      return new Response(JSON.stringify({
        error: "Forecast generation failed. Please try again in a moment.",
        confidence_score: 0,
      }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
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
      parsed = { raw_response: content, confidence_score: 50 };
    }

    if (!parsed.confidence_score) parsed.confidence_score = 60;

    // Deduct credits (skip for admins)
    let newBalance = currentBalance;
    if (!isAdmin) {
      newBalance = currentBalance - CREDIT_COST;
      await supabase.from("user_credits").update({ balance: newBalance }).eq("user_id", userId);
      await supabase.from("credit_transactions").insert({
        user_id: userId, amount: -CREDIT_COST, action: "deduct", feature: "predictive_forecast",
      });
    }

    // Save forecast (non-blocking)
    const costInr = (tokensUsed / 1000) * 0.05;
    supabase.from("forecasts").insert({
      user_id: userId,
      dataset_name: datasetName,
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
    }).then(() => {}).catch(e => console.error("DB save error:", e));

    return new Response(JSON.stringify({
      success: true,
      ...parsed,
      credits_used: isAdmin ? 0 : CREDIT_COST,
      credits_remaining: isAdmin ? 999999 : newBalance,
      tokens_used: tokensUsed,
      cost_inr: costInr,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("predictive-forecast error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error", confidence_score: 0 }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
