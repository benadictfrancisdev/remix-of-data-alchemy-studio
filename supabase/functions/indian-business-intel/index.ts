// Indian Business Sync & Intelligence Layer - 5 AI modules in one edge function
// Modules: churn, inventory, revenue_drop, segmentation, sales_performance
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getVerifiedUserId } from "../_shared/firebaseAuth.ts";
import { chargeCredits, refundCredits, creditLimitBody, CREDIT_CHECK_FAILED, type CreditCharge } from "../_shared/planCredits.ts";
import { aiRetired, LEGACY_AI_RETIRED } from "../_shared/aiRetired.ts";

const ADMIN_EMAIL = "benadictfrancis.dev@gmail.com";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-request-id",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const PROMPTS: Record<string, string> = {
  churn: `You are a customer retention analyst for an Indian SMB. From the customer summary, identify high-churn-risk customers and explain WHY in plain English. Output strict JSON: {"headline":"...","insights":[{"title":"...","detail":"...","severity":"high|medium|low","action":"..."}],"top_at_risk":[{"name":"...","reason":"...","score":0-100}]}`,
  inventory: `You are a retail inventory advisor for an Indian SMB. From the sales+stock summary, recommend what to restock, when, and how much. Output strict JSON: {"headline":"...","insights":[{"title":"...","detail":"...","severity":"high|medium|low","action":"..."}],"restock_list":[{"sku":"...","quantity":0,"urgency":"now|this_week|this_month","reason":"..."}]}`,
  revenue_drop: `You are a revenue diagnostics analyst for an Indian SMB. From the revenue summary, find the root cause of any drop by region/product/segment. Output strict JSON: {"headline":"...","insights":[{"title":"...","detail":"...","severity":"high|medium|low","action":"..."}],"root_causes":[{"dimension":"region|product|segment","value":"...","impact_pct":0,"reason":"..."}]}`,
  segmentation: `You are a customer segmentation strategist for an Indian SMB. Group customers into actionable segments. Output strict JSON: {"headline":"...","insights":[{"title":"...","detail":"...","severity":"high|medium|low","action":"..."}],"segments":[{"name":"High Value|At Risk|Frequent Buyers|One-time","size_pct":0,"description":"...","action":"..."}]}`,
  sales_performance: `You are a sales performance coach for an Indian SMB. Compare reps/regions/products and surface winners, losers, and growth opportunities. Output strict JSON: {"headline":"...","insights":[{"title":"...","detail":"...","severity":"high|medium|low","action":"..."}],"top_performers":[{"name":"...","metric":"...","value":"..."}],"underperformers":[{"name":"...","metric":"...","value":"...","recommendation":"..."}]}`,
};

function summarizeForAI(data: Record<string, unknown>[], columns: string[], maxRows = 200) {
  if (!data?.length) return { rows: 0, columns: [], sample: [] };
  const numericCols: string[] = [];
  const categoricalCols: string[] = [];
  for (const c of columns) {
    const v = data.find((r) => r[c] != null)?.[c];
    if (typeof v === "number") numericCols.push(c);
    else categoricalCols.push(c);
  }
  const stats: Record<string, unknown> = {};
  for (const c of numericCols) {
    const vals = data.map((r) => Number(r[c])).filter((v) => !isNaN(v));
    if (!vals.length) continue;
    const sum = vals.reduce((a, b) => a + b, 0);
    stats[c] = { count: vals.length, sum, avg: +(sum / vals.length).toFixed(2), min: Math.min(...vals), max: Math.max(...vals) };
  }
  const groupCounts: Record<string, Record<string, number>> = {};
  for (const c of categoricalCols.slice(0, 6)) {
    const counts: Record<string, number> = {};
    for (const r of data) {
      const k = String(r[c] ?? "Unknown");
      counts[k] = (counts[k] || 0) + 1;
    }
    groupCounts[c] = Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10));
  }
  return { rows: data.length, columns, numeric_stats: stats, categorical_top_values: groupCounts, sample: data.slice(0, 5) };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  // Identity comes only from the verified token; each run costs 1 plan credit.
  const identity = await getVerifiedUserId(req);
  if (!identity) return reply({ success: false, error: "Sign in to run this analysis.", code: "AUTH_REQUIRED" }, 401);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  let charge: CreditCharge | null = null;
  const refund = async () => { const c = charge; charge = null; await refundCredits(db, identity.userId, c, "indian_business_intel"); };
  try {
    const { module, data, columns, datasetName, summary: preSummary } = await req.json();
    if (!module || !PROMPTS[module]) {
      return new Response(JSON.stringify({ success: false, error: "Invalid module" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (!preSummary && (!Array.isArray(data) || !data.length)) {
      return new Response(JSON.stringify({ success: false, error: "No data provided" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    // Retired: every AI feature now goes through the `ai` function.
    if (LEGACY_AI_RETIRED) return aiRetired(corsHeaders);
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const summary = preSummary && typeof preSummary === "object" ? { ...preSummary, rows: Number(preSummary.rows) || 0 } : summarizeForAI(data, columns || Object.keys(data[0] || {}));
    if (JSON.stringify(summary).length > 12000) return new Response(JSON.stringify({ success: false, error: "Summary too large" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const userMsg = `Dataset: ${datasetName || "unnamed"}\nSummary:\n${JSON.stringify(summary)}\n\nReturn compact JSON only, max 4 insights, max 5 list items. No markdown.`;

    if (identity.email?.toLowerCase() !== ADMIN_EMAIL) {
      const charged = await chargeCredits(db, identity.userId, 1, "indian_business_intel");
      if (!charged) return reply(CREDIT_CHECK_FAILED, 503);
      if (!charged.allowed) return reply(creditLimitBody(charged), 402);
      charge = charged;
    }

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-lite",
        max_tokens: 600,
        messages: [{ role: "system", content: PROMPTS[module] }, { role: "user", content: userMsg }],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiResp.ok) await refund();
    if (aiResp.status === 429) return new Response(JSON.stringify({ success: false, error: "Rate limit reached. Try again in a minute." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (aiResp.status === 402) return new Response(JSON.stringify({ success: false, error: "AI credits exhausted. Add credits in Workspace settings." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (!aiResp.ok) {
      const t = await aiResp.text();
      throw new Error(`AI gateway ${aiResp.status}: ${t.slice(0, 200)}`);
    }
    const json = await aiResp.json();
    const raw = json?.choices?.[0]?.message?.content ?? "{}";
    let parsed: unknown = {};
    try { parsed = JSON.parse(raw); } catch {
      await refund();
      return new Response(JSON.stringify({ success: false, error: "AI returned an unreadable response. Please retry.", code: "AI_PARSE_FAILED" }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    return new Response(JSON.stringify({ success: true, data: parsed, summary: { rows: summary.rows } }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    await refund();
    console.error("indian-business-intel error", e);
    return new Response(JSON.stringify({ success: false, error: e instanceof Error ? e.message : "Unknown error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
