// The only place the app asks for AI. Every feature sends { task, datasetId, payload }
// to the `ai` function and gets back { ok, data } or { ok: false, code, message }.
import { supabase } from "@/integrations/supabase/client";
import { notifyAiUsed, reportIfPlanLimit } from "@/lib/planLimits";
import type { AskAnswer, AskPayload, FactsPayload, InsightsAnswer, ReportAnswer, Task } from "../../supabase/functions/ai/contract";

export type AiFailure = { ok: false; code: string; message: string };
export type AiResponse<T> = { ok: true; data: T } | AiFailure;
interface TaskMap {
  ask: { payload: AskPayload; data: AskAnswer };
  insights: { payload: FactsPayload; data: InsightsAnswer };
  report: { payload: FactsPayload; data: ReportAnswer };
}

/** True when the account can use AI on this dataset: browser-only datasets have no account record. */
export const isAccountDataset = (datasetId: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(datasetId);

export async function callAI<T extends Task>(task: T, datasetId: string, payload: TaskMap[T]["payload"]): Promise<AiResponse<TaskMap[T]["data"]>> {
  try {
    // The shared invoke wrapper adds the sign-in token and hands back the JSON body of error responses.
    const { data, error } = await supabase.functions.invoke("ai", { body: { task, datasetId, payload } });
    const body = data as Record<string, unknown> | null;
    if (body && body.ok === true && "data" in body) return { ok: true, data: body.data as TaskMap[T]["data"] };
    if (body && body.ok === false && typeof body.code === "string") {
      reportIfPlanLimit(body);
      return { ok: false, code: body.code, message: typeof body.message === "string" ? body.message : "AI is unavailable." };
    }
    return { ok: false, code: "AI_FAILED", message: error?.message ? "AI could not be reached. Check your connection and try again." : "AI returned an unexpected reply." };
  } catch {
    return { ok: false, code: "AI_FAILED", message: "AI could not be reached. Check your connection and try again." };
  } finally {
    // A charge or a refund may have happened: reload the credits shown on screen.
    notifyAiUsed();
  }
}
