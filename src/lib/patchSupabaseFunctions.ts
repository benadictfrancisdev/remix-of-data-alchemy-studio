/**
 * Global patch: automatically injects the Firebase ID token + userId
 * into every `supabase.functions.invoke()` call so that ALL edge
 * function calls are authenticated without changing 60+ call-sites.
 *
 * IMPORTANT: `supabase.functions` is a *getter* on SupabaseClient that returns
 * a brand-new FunctionsClient on every access. Patching
 * `supabase.functions.invoke` therefore patches a throwaway object and does
 * nothing. We instead capture ONE FunctionsClient, patch it, and pin it onto
 * the client instance so every call-site shares the patched instance.
 *
 * Import this module once (side-effect import) in main.tsx.
 */
import { supabase } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";
import { getActiveDataset, getEffectiveRows } from "@/lib/datasetLibrary";
import { createAnalysisContext, describeScope } from "@/lib/analysisContext";
import { reportIfPlanLimit } from "@/lib/planLimits";

// Capture a single FunctionsClient and pin it (the prototype getter would
// otherwise hand out a fresh, unpatched client on every property access).
const functionsClient = supabase.functions;
Object.defineProperty(supabase, "functions", {
  get: () => functionsClient,
  configurable: true,
});

const originalInvoke = functionsClient.invoke.bind(functionsClient);


// Wait briefly for Firebase auth to initialize (handles race on first page load)
function waitForAuthReady(timeoutMs = 1500): Promise<void> {
  return new Promise((resolve) => {
    if (auth.currentUser) return resolve();
    const timer = setTimeout(() => {
      unsub();
      resolve();
    }, timeoutMs);
    const unsub = auth.onAuthStateChanged(() => {
      clearTimeout(timer);
      unsub();
      resolve();
    });
  });
}

functionsClient.invoke = (async (functionName: string, options?: any) => {
  const opts = options ?? {};
  // Retired callers never send old payloads (including rows) over the network.
  const oldAI = ["data-agent", "spacebot", "predictive-forecast", "indian-business-intel", "ada-agent-run"];
  const health = ["health", "__ping", "__health", "__health__"].includes(opts.body?.action ?? opts.body?.message);
  if ((oldAI.includes(functionName) && !health) || (functionName === "db-connect" && opts.body?.action === "nl-query")) {
    return { data: { ok: false, success: false, code: "AI_RETIRED", error: "This older AI tool is switched off. Use Ask or Insights for AI answers.", message: "This older AI tool is switched off. Use Ask or Insights for AI answers." }, error: null } as any;
  }

  if (functionName === "data-agent" && opts.body && Array.isArray(opts.body.data) && !opts.body.analysisContext) {
    const active = getActiveDataset();
    const rows = active ? getEffectiveRows(active) : [];
    const provided = opts.body.data as Record<string, unknown>[];
    // Only attach canonical scope if this input is demonstrably its retained prefix.
    const matches = active?.name === opts.body.datasetName && provided.length <= rows.length &&
      provided.every((row, index) => JSON.stringify(row) === JSON.stringify(rows[index]));
    if (active && matches) {
      const context = createAnalysisContext({ ...active, rows, state: active.state ?? "raw" });
      opts.body = { ...opts.body, analysisContext: context,
        additionalContext: `${opts.body.additionalContext ?? ""}\nSource scope: ${describeScope(context)}. Request includes ${provided.length} example rows, which may be further limited by the service.` };
    }
  }
  const headers: Record<string, string> = { ...(opts.headers ?? {}) };

  // Request tracing: every call carries an id the backend echoes back, so a
  // browser-side failure can be matched to a server log line.
  if (!headers["x-request-id"]) {
    headers["x-request-id"] =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `rid-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  // Ensure Firebase auth has resolved before reading currentUser
  await waitForAuthReady();

  const currentUser = auth.currentUser;
  if (currentUser) {
    try {
      const idToken = await currentUser.getIdToken();
      // Only set if caller didn't already provide one
      if (!headers["Authorization"] && !headers["authorization"]) {
        headers["Authorization"] = `Bearer ${idToken}`;
      }
    } catch (err) {
      console.warn("[PatchFn] Failed to get Firebase ID token:", err);
    }

    // Inject userId + userEmail for the (non-AI) functions that still read them
    // from the body. Security-sensitive functions ignore these and derive the
    // identity from the verified Authorization token instead.
    if (functionName !== "ai" && opts.body && typeof opts.body === "object" && !Array.isArray(opts.body)) {
      if (!opts.body.userId) opts.body.userId = currentUser.uid;
      if (!opts.body.userEmail && currentUser.email) opts.body.userEmail = currentUser.email;
    }
  }

  const result = await originalInvoke(functionName, { ...opts, headers });

  // ─── API contract bridge ───
  // Edge functions now return real HTTP status codes (400/401/402/429/500…)
  // instead of always 200. supabase-js turns any non-2xx into a
  // FunctionsHttpError with `data: null`, which would break the ~60 call-sites
  // that read `data.success` / `data.error`. We re-read the JSON body and hand
  // it back as `data`, so callers keep working while the wire protocol is
  // correct for monitoring, retries and non-JS clients.
  const errorContext = (result as any)?.error?.context;
  if (errorContext && typeof errorContext.text === "function") {
    const response = errorContext as Response;
    try {
      const raw = await (typeof response.clone === "function" ? response.clone() : response).text();
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === "object") {
        if (response.status === 429) {
          console.warn(`[PatchFn] ${functionName} rate limited (retry in ${parsed.retry_after_seconds ?? "?"}s)`);
        }
        // A plan refusal from any function opens the upgrade dialog naming the limit.
        if (response.status === 402) reportIfPlanLimit(parsed);
        return { data: parsed, error: null } as any;
      }
    } catch (bridgeErr) {
      console.warn(`[PatchFn] ${functionName} non-JSON error body`, bridgeErr);
    }
  }

  return result;
}) as typeof functionsClient.invoke;

// eslint-disable-next-line no-console
console.log("[PatchFn] supabase.functions.invoke patched with Firebase auth");
