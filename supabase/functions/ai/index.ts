// The single AI entry point. Every AI feature in the app calls this function with
// { task, datasetId, payload }; nothing else in the project talks to a model.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { getVerifiedUserId } from "../_shared/firebaseAuth.ts";
import { chargeCredits, refundCredits, creditLimitBody, type CreditCharge } from "../_shared/planCredits.ts";
import { runAi } from "./core.ts";
import { TASKS } from "./contract.ts";

const ADMIN_EMAIL = "benadictfrancis.dev@gmail.com";
const Envelope = z.object({ task: z.enum(TASKS), datasetId: z.string().min(1).max(200), payload: z.record(z.unknown()) }).strict();

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

/** Calls Gemini asking for JSON. The key and the model come from the project's secrets. */
function geminiCaller(apiKey: string, model: string) {
  return async (system: string, user: string, signal: AbortSignal): Promise<string> => {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0, maxOutputTokens: 2048 },
      }),
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`MODEL_HTTP_${response.status}`);
    }
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
    if (!text) throw new Error("MODEL_EMPTY");
    return text;
  };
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
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  const model = Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";
  const admin = identity?.email?.toLowerCase() === ADMIN_EMAIL;
  const feature = `ai_${(input as { task?: string })?.task ?? "unknown"}`;
  let charged: CreditCharge | null = null;
  const started = Date.now();

  const result = await runAi(input, {
    userId: identity?.userId ?? null,
    ownsDataset: async (userId, datasetId) => {
      const { data, error } = await db.from("datasets").select("id").eq("id", datasetId).eq("user_id", userId).maybeSingle();
      return !error && Boolean(data);
    },
    // One credit, taken in a single atomic database step before the model is called.
    charge: async (userId) => {
      if (admin) return { allowed: true };
      charged = await chargeCredits(db, userId, 1, feature);
      if (!charged) return null;
      return charged.allowed ? { allowed: true } : { allowed: false, extra: (({ limit, max, used, cost, plan, balance }) => ({ limit, max, used, cost, plan, balance }))(creditLimitBody(charged)) };
    },
    refund: async (userId) => { await refundCredits(db, userId, charged, feature); },
    callModel: apiKey ? geminiCaller(apiKey, model) : null,
    timeoutMs: 30_000,
  });

  const body = result.body as { ok: boolean; code?: string };
  console.log(JSON.stringify({ fn: "ai", task: feature, status: result.status, code: body.ok ? "OK" : body.code, ms: Date.now() - started }));
  return json(result.status, result.body);
});
