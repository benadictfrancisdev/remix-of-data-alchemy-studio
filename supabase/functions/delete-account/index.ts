// Deletes the signed-in account's data. Identity comes only from the verified sign-in token,
// so an account can delete nothing but itself. Any running Pro subscription is stopped first,
// so nobody is charged for an account that no longer exists.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { getVerifiedUserId } from "../_shared/firebaseAuth.ts";
import { razorpayApi } from "../_shared/razorpaySubscription.ts";

const Body = z.object({ confirm: z.literal("DELETE") });
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ success: false, error: "Method not allowed" }, 405);
  try {
    const verified = await getVerifiedUserId(req);
    if (!verified) return reply({ success: false, error: "Sign in to delete your account.", code: "AUTH_REQUIRED" }, 401);
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return reply({ success: false, error: "Type DELETE to confirm.", code: "CONFIRM_REQUIRED" }, 400);

    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const userId = verified.userId;

    // Stop billing before anything is removed; if that fails, nothing is deleted.
    const { data: subs, error: subErr } = await db.from("razorpay_subscriptions").select("id, status")
      .eq("user_id", userId).in("status", ["created", "authenticated", "active", "pending"]);
    if (subErr) throw new Error(`subscription lookup failed: ${subErr.message}`);
    for (const sub of subs ?? []) {
      try {
        await razorpayApi(`subscriptions/${sub.id}/cancel`, { method: "POST", body: { cancel_at_cycle_end: 0 } });
      } catch (e) {
        // Already ended on Razorpay's side is fine; anything else stops the deletion.
        const remote = await razorpayApi(`subscriptions/${sub.id}`).catch(() => null);
        if (!remote || !["cancelled", "completed", "expired"].includes(remote.status)) {
          console.error("[delete-account] could not cancel subscription", sub.id, e instanceof Error ? e.message : e);
          return reply({ success: false, error: "Your Pro subscription could not be cancelled, so nothing was deleted. Please try again, or cancel Pro first.", code: "CANCEL_FAILED" }, 502);
        }
      }
    }

    const { data, error } = await db.rpc("delete_user_data", { _uid: userId });
    if (error) throw new Error(`delete failed: ${error.message}`);
    console.log(`[delete-account] removed ${data?.rows ?? 0} rows for one account`);
    return reply({ success: true, data: { rows: data?.rows ?? 0 } });
  } catch (e) {
    console.error("[delete-account] error", e instanceof Error ? e.message : e);
    return reply({ success: false, error: "Your account could not be deleted. Nothing was removed; please try again.", code: "INTERNAL_ERROR" }, 500);
  }
});
