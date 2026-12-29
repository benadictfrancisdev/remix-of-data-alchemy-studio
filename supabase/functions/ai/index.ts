// The single AI entry point. Every AI feature in the app calls this function with
// { task, datasetId, payload }; nothing else in the project talks to a model.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { getVerifiedUserId } from "../_shared/firebaseAuth.ts";
import { chargeCredits, refundCredits, creditLimitBody, type CreditCharge } from "../_shared/planCredits.ts";
import type {} from "../_shared/ai-gateway/models.d.ts";
import { streamResponse, GatewayError } from "npm:@lovable.dev/ai-gateway@0.4.1";
import { runAi } from "./core.ts";
import { TASKS } from "./contract.ts";

const MODEL = "openai/gpt-6-astra";
const Envelope = z.object({ task: z.enum(TASKS), datasetId: z.string().min(1).max(200), payload: z.record(z.unknown()) }).strict();

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

/** One Lovable AI call in JSON mode. The reply is read to its end; the sign-in key is handled by the SDK. */
async function callModel(system: string, user: string): Promise<string> {
  let text = "", completed = false;
  try {
    const stream = await streamResponse({
      model: MODEL,
      input: [{ role: "developer", content: system }, { role: "user", content: user }],
      text: { format: { type: "json_object" } },
    });
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
      else if (event.type === "response.completed") completed = true;
    }
  } catch (e) {
    // A filtered request is final: it is not retried, and the credit is given back.
    if (e instanceof GatewayError && e.remote?.code === "content_filter") throw new Error("CONTENT_FILTERED");
    throw e;
  }
  if (!completed || !text) throw new Error("MODEL_INCOMPLETE");
  return text;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { ok: false, code: "INVALID_REQUEST", message: "Use POST." });

  const url = Deno.env.get("SUPABASE_URL"), serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json(503, { ok: false, code: "NOT_CONFIGURED", message: "AI is temporarily unavailable." });

  const identity = await getVerifiedUserId(req);
  let input: unknown;
  try { input = await req.json(); } catch { return json(400, { ok: false, code: "INVALID_REQUEST", message: "Body must be JSON." }); }
  if (identity) {
    const parsed = Envelope.safeParse(input);
    if (!parsed.success) return json(400, { ok: false, code: "INVALID_REQUEST", message: "Send { task, datasetId, payload }.", fields: parsed.error.flatten().fieldErrors });
    input = parsed.data;
  }

  const db = createClient(url, serviceKey);
  const feature = `ai_${(input as { task?: string })?.task ?? "unknown"}`;
  let charged: CreditCharge | null = null;
  let canonicalColumns: string[] = [];
  const started = Date.now();

  const result = await runAi(input, {
    userId: identity?.userId ?? null,
    ownsDataset: async (userId, datasetId) => {
      const { data, error } = await db.from("datasets").select("id, columns").eq("id", datasetId).eq("user_id", userId).maybeSingle();
      canonicalColumns = Array.isArray(data?.columns) ? data.columns.map((c: unknown) => typeof c === "string" ? c : typeof c === "object" && c !== null && "name" in c ? String(c.name) : "").filter(Boolean) : [];
      return !error && Boolean(data);
    },
    datasetColumns: () => canonicalColumns,
    // One credit, taken in a single atomic database step before the model is called.
    charge: async (userId) => {
      charged = await chargeCredits(db, userId, 1, feature);
      if (!charged) return null;
      return charged.allowed ? { allowed: true } : { allowed: false, extra: (({ limit, max, used, cost, plan, balance }) => ({ limit, max, used, cost, plan, balance }))(creditLimitBody(charged)) };
    },
    refund: async (userId) => { await refundCredits(db, userId, charged, feature); },
    callModel: Deno.env.get("LOVABLE_API_KEY") ? callModel : null,
    onError: (e) => console.error("[ai] model call failed", e instanceof GatewayError ? JSON.stringify({ code: e.code, http: e.httpStatus, ids: e.ids }) : e instanceof Error ? e.message : "unknown"),
  });

  const body = result.body as { ok: boolean; code?: string };
  console.log(JSON.stringify({ fn: "ai", task: feature, status: result.status, code: body.ok ? "OK" : body.code, ms: Date.now() - started }));
  return json(result.status, result.body);
});
