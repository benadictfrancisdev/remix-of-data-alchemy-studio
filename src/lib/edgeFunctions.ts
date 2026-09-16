import { supabase } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";
import { getModelMode } from "@/lib/aiModels";

// Functions that honour the user's chosen reasoning mode.
const MODEL_AWARE_FUNCTIONS = new Set(["data-agent", "spacebot", "predictive-forecast", "ada-agent-run"]);

/**
 * Invoke a Supabase edge function with Firebase ID token authentication.
 * This wraps supabase.functions.invoke() to automatically include
 * the Firebase auth token in the Authorization header.
 */
export async function invokeEdgeFunction<T = Record<string, unknown>>(
  functionName: string,
  body: Record<string, unknown>,
  options?: { headers?: Record<string, string> }
): Promise<{ data: T | null; error: Error | null }> {
  const headers: Record<string, string> = { ...options?.headers };

  // Get Firebase ID token if user is logged in
  const currentUser = auth.currentUser;
  if (currentUser) {
    try {
      const idToken = await currentUser.getIdToken();
      headers["Authorization"] = `Bearer ${idToken}`;
    } catch (err) {
      console.warn("[EdgeFn] Failed to get Firebase ID token:", err);
    }
  }

  const payload =
    MODEL_AWARE_FUNCTIONS.has(functionName) && body.modelMode === undefined
      ? { ...body, modelMode: getModelMode() }
      : body;

  const { data, error } = await supabase.functions.invoke(functionName, {
    body: payload,
    headers,
  });

  return { data: data as T | null, error };
}
