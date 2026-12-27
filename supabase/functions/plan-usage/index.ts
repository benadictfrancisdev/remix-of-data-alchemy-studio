// Returns the signed-in account's plan, limits and current usage.
// Identity comes only from the verified Firebase token, so an account can read only its own numbers.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { getVerifiedUserId } from "../_shared/firebaseAuth.ts";

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const verified = await getVerifiedUserId(req);
    if (!verified) return reply({ success: false, error: "Sign in to see your plan and usage.", code: "AUTH_REQUIRED" }, 401);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data, error } = await db.rpc("plan_usage", { _uid: verified.userId });
    if (error || !data) {
      console.error("[plan-usage] lookup failed", error?.message);
      return reply({ success: false, error: "Your plan could not be loaded. Please try again.", code: "PLAN_LOOKUP_FAILED" }, 500);
    }
    return reply({ success: true, data });
  } catch (e) {
    console.error("[plan-usage] error", e instanceof Error ? e.message : e);
    return reply({ success: false, error: "Your plan could not be loaded. Please try again.", code: "INTERNAL_ERROR" }, 500);
  }
});
