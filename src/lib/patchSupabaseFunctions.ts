/**
 * Global patch: automatically injects the Firebase ID token + userId
 * into every `supabase.functions.invoke()` call so that ALL edge
 * function calls are authenticated without changing 60+ call-sites.
 *
 * Import this module once (side-effect import) in main.tsx.
 */
import { supabase } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";

const originalInvoke = supabase.functions.invoke.bind(supabase.functions);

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

supabase.functions.invoke = async (functionName: string, options?: any) => {
  const opts = options ?? {};
  const headers: Record<string, string> = { ...(opts.headers ?? {}) };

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
    if (opts.body && typeof opts.body === "object" && !Array.isArray(opts.body)) {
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
  if (result.error && (result.error as any).context instanceof Response) {
    const response = (result.error as any).context as Response;
    try {
      const parsed = await response.clone().json();
      if (parsed && typeof parsed === "object") {
        if (response.status === 429 && parsed.retry_after_seconds) {
          console.warn(`[PatchFn] ${functionName} rate limited, retry in ${parsed.retry_after_seconds}s`);
        }
        return { data: parsed, error: null } as any;
      }
    } catch {
      // Non-JSON error body — fall through and surface the original error.
    }
  }

  return result;
};

// eslint-disable-next-line no-console
console.log("[PatchFn] supabase.functions.invoke patched with Firebase auth");
