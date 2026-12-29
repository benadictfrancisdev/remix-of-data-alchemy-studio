// Orchestration for the `ai` function with its side effects injected, so the
// charge → call → validate → retry → refund order can be tested without a network.
import { checkAnswer, checkPayload, retryNote, systemPrompt, TASKS, type Task } from "./contract.ts";

export type AiResult = { status: number; body: { ok: true; data: unknown } | ({ ok: false; code: string; message: string } & Record<string, unknown>) };
export interface AiDeps {
  /** Verified caller, or null. */
  userId: string | null;
  ownsDataset: (userId: string, datasetId: string) => Promise<boolean>;
  /** Canonical column names from the owned dataset record, not from the caller. */
  datasetColumns?: () => string[];
  /** null: the check could not run. allowed=false: no credits left (extra carries the plan details). */
  charge: (userId: string) => Promise<{ allowed: boolean; extra?: Record<string, unknown> } | null>;
  refund: (userId: string) => Promise<void>;
  /** Returns the model's raw text. null when AI is not configured. */
  callModel: ((system: string, user: string, signal: AbortSignal) => Promise<string>) | null;
  /** Optional deadline. Left unset for Lovable AI, whose calls run to completion (a cut-off call would still be billed). */
  timeoutMs?: number;
  /** Called with the error of a failed model call, for logging. */
  onError?: (error: unknown) => void;
}

const fail = (status: number, code: string, message: string, extra: Record<string, unknown> = {}): AiResult => ({ status, body: { ok: false, code, message, ...extra } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseJson(text: string): unknown {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
  return JSON.parse(trimmed);
}

export async function runAi(input: unknown, deps: AiDeps): Promise<AiResult> {
  if (!deps.userId) return fail(401, "AUTH_REQUIRED", "Sign in to use AI.");
  const body = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const task = body.task as Task;
  if (!(TASKS as readonly unknown[]).includes(task)) return fail(400, "INVALID_REQUEST", `task must be one of ${TASKS.join(", ")}.`);
  if (typeof body.datasetId !== "string" || !body.datasetId || body.datasetId.length > 200) return fail(400, "INVALID_REQUEST", "datasetId is required.");
  const payload = checkPayload(task, body.payload);
  if (payload.ok === false) return fail(400, "INVALID_REQUEST", payload.errors.join("; "));
  // Ownership before anything is charged or sent. Browser-only datasets have no account record.
  if (!UUID.test(body.datasetId) || !(await deps.ownsDataset(deps.userId, body.datasetId))) return fail(404, "DATASET_NOT_FOUND", "This dataset is not saved to your account, so AI cannot be used with it.");
  if (deps.datasetColumns) {
    const names = new Set(deps.datasetColumns());
    if (payload.value.columns.some(c => !names.has(c.name))) return fail(400, "UNKNOWN_COLUMN", "One or more columns are not in this dataset. Select the dataset again.");
  }
  if (!deps.callModel) return fail(503, "NOT_CONFIGURED", "AI is not set up yet. Nothing was charged.");

  const charge = await deps.charge(deps.userId);
  if (!charge) return fail(503, "CREDIT_CHECK_FAILED", "Your AI credits could not be checked just now. Nothing was charged.");
  if (!charge.allowed) return fail(402, "INSUFFICIENT_CREDITS", "You have used all of this month's AI credits.", charge.extra);

  const controller = new AbortController();
  const timer = deps.timeoutMs ? setTimeout(() => controller.abort(), deps.timeoutMs) : undefined;
  const system = systemPrompt(task);
  const user = JSON.stringify(payload.value);
  try {
    let errors: string[] = [];
    // One call, and one retry only when the reply is not valid for the task.
    for (let attempt = 0; attempt < 2; attempt++) {
      const text = await deps.callModel(system, attempt === 0 ? user : `${user}\n\n${retryNote(errors)}`, controller.signal);
      let raw: unknown;
      try { raw = parseJson(text); } catch { errors = ["reply was not valid JSON"]; continue; }
      const checked = checkAnswer(task, raw, payload.value);
      if (checked.ok === true) return { status: 200, body: { ok: true, data: checked.value } };
      errors = checked.errors;
    }
    await deps.refund(deps.userId);
    return fail(502, "INVALID_OUTPUT", "AI did not return a usable answer. Your credit was returned.");
  } catch (e) {
    deps.onError?.(e);
    await deps.refund(deps.userId);
    const timedOut = controller.signal.aborted || (e instanceof Error && e.message === "TIMEOUT");
    if (e instanceof Error && e.message === "CONTENT_FILTERED") return fail(422, "CONTENT_FILTERED", "AI declined this request. Your credit was returned.");
    return timedOut
      ? fail(504, "TIMEOUT", "AI took too long to answer. Your credit was returned.")
      : fail(502, "AI_FAILED", "AI could not be reached. Your credit was returned.");
  } finally {
    clearTimeout(timer);
  }
}
