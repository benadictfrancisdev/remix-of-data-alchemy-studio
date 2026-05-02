// sync-profile — upserts a Firebase user into public.profiles using
// the service role, bypassing RLS (which is keyed to Supabase auth.uid()).
// Required because users authenticate via Firebase but profiles live in Supabase.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function base64UrlDecode(s: string): Uint8Array {
  const padded = s.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

// Verify the Firebase ID token (issuer + audience + exp). Same pattern used
// by the other Lovable edge functions in this project.
function verifyFirebaseUid(req: Request): string | null {
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  try {
    const parts = auth.substring(7).split(".");
    if (parts.length !== 3) return null;
    const p = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1])));
    if (!p.iss?.startsWith?.("https://securetoken.google.com/")) return null;
    if (p.aud !== "spaceforge-69fc6") return null;
    if (p.exp * 1000 < Date.now()) return null;
    return p.sub as string;
  } catch {
    return null;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const tokenUid = verifyFirebaseUid(req);
    // Trust the verified token UID; fall back to body only when no token (dev).
    const userId = tokenUid || (body.userId as string | undefined);
    if (!userId) return json(401, { success: false, error: "Unauthorized" });

    const display_name = (body.displayName as string | null | undefined) ?? null;
    const email = (body.email as string | undefined)?.toLowerCase() ?? null;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { error } = await supabase
      .from("profiles")
      .upsert({ id: userId, display_name, email }, { onConflict: "id" });

    if (error) {
      console.error("sync-profile upsert failed:", error.message);
      return json(200, { success: false, error: error.message });
    }
    return json(200, { success: true });
  } catch (err) {
    console.error("sync-profile error:", err);
    return json(200, { success: false, error: (err as Error).message });
  }
});
