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

    // Inject userId + userEmail into the body so edge functions
    // have a fallback even if token verification fails
    if (opts.body && typeof opts.body === "object" && !Array.isArray(opts.body)) {
      if (!opts.body.userId) opts.body.userId = currentUser.uid;
      if (!opts.body.userEmail && currentUser.email) opts.body.userEmail = currentUser.email;
    }
  }

  return originalInvoke(functionName, { ...opts, headers });
};

// eslint-disable-next-line no-console
console.log("[PatchFn] supabase.functions.invoke patched with Firebase auth");
