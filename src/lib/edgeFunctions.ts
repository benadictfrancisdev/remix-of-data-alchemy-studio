import { supabase } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";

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

  const { data, error } = await supabase.functions.invoke(functionName, {
    body,
    headers,
  });

  return { data: data as T | null, error };
}
