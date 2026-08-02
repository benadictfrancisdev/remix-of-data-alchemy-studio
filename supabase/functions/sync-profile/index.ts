// sync-profile — upserts a Firebase user into public.profiles using
// the service role, bypassing RLS (which is keyed to Supabase auth.uid()).
// Required because users authenticate via Firebase but profiles live in Supabase.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getVerifiedUserId } from "../_shared/firebaseAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version, x-request-id",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const verified = await getVerifiedUserId(req);
    if (!verified) return json(401, { success: false, error: "Unauthorized" });
    const userId = verified.userId;

    const display_name = (body.displayName as string | null | undefined) ?? null;
    const email = ((body.email as string | undefined) ?? verified.email)?.toLowerCase() ?? null;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { error } = await supabase
      .from("profiles")
      .upsert({ id: userId, display_name, email }, { onConflict: "id" });

    if (error) {
      console.error("sync-profile upsert failed:", error.message);
      return json(500, { success: false, error: error.message });
    }
    return json(200, { success: true });
  } catch (err) {
    console.error("sync-profile error:", err);
    return json(500, { success: false, error: (err as Error).message });
  }
});
