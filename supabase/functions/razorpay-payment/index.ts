import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getVerifiedUserId } from "../_shared/firebaseAuth.ts";
import { PRO_PRICE, RazorpayError, modeOf, razorpayApi } from "../_shared/razorpaySubscription.ts";

// Server-side admin list (mirrors src/utils/adminConfig.ts); admins are never charged.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version, x-request-id",
};

const PLAN_CREDITS: Record<string, number> = {
  free: 50, standard: 200, pro: 800, team: 2000,
  micro: 100, power: 500, hyper: 1500,
};

const VALID_PLAN_SLUGS = ["free", "standard", "pro", "team"];
const VALID_TOPUP_SLUGS = ["micro", "power", "hyper"];

function jsonRes(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function errRes(error: string, code: string, status = 400) {
  return jsonRes({ error, code }, status);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const RAZORPAY_KEY_ID = Deno.env.get("RAZORPAY_KEY_ID");
    const RAZORPAY_KEY_SECRET = Deno.env.get("RAZORPAY_KEY_SECRET");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const body = await req.json();
    const { action } = body;

    if (!action) return errRes("Missing action", "MISSING_ACTION");
    // Identity comes only from the verified sign-in token, never from the request body.
    const verified = await getVerifiedUserId(req);
    if (!verified) return errRes("Sign in required", "AUTH_REQUIRED", 401);
    if (body.userId && body.userId !== verified.userId) return errRes("Account mismatch", "FORBIDDEN", 403);
    const userId = verified.userId;
    // Admin access comes from the roles list (by account id), never from an email address.
    const { data: adminRole } = await supabase.rpc("has_role", { _uid: userId, _role: "admin" });
    const isAdmin = adminRole === true;

    if (isAdmin && action === "subscription-status") {
      return jsonRes({
        credits: { user_id: userId, balance: null, monthly_credits: null, plan_slug: "admin", credits_reset_at: null },
        subscription: { status: "active", starts_at: null, expires_at: null, plan: { name: "Admin", slug: "admin" } },
        is_admin: true,
      });
    }
    if (isAdmin && action === "deduct-credits") {
      return jsonRes({ success: true, balance: null, is_admin: true });
    }

    // Verify user exists in profiles table
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    if (!profile) {
      // Auto-create profile if missing (first-time user)
      await supabase.from("profiles").upsert({ id: userId });
    }

    console.log(`Action: ${action}, User: ${userId}`);

    // ─── PAYMENT HISTORY ───────────────────────────────────────
    if (action === "payment-history") {
      const { data: payments } = await supabase
        .from("payments")
        .select("id, razorpay_order_id, razorpay_payment_id, amount_inr, status, created_at, subscription_id, metadata")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50);

      const { data: subscriptions } = await supabase
        .from("user_subscriptions")
        .select("id, plan_id, status, starts_at, expires_at, razorpay_payment_id, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10);

      const enriched = [];
      for (const sub of subscriptions || []) {
        const { data: plan } = await supabase
          .from("subscription_plans")
          .select("name, slug")
          .eq("id", sub.plan_id)
          .single();
        enriched.push({ ...sub, plan_name: plan?.name || "Unknown", plan_slug: plan?.slug || "" });
      }

      return jsonRes({ payments: payments || [], subscriptions: enriched });
    }

    // ─── SUBSCRIPTION STATUS ──────────────────────────────────
    if (action === "subscription-status") {
      let { data: credits } = await supabase
        .from("user_credits")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      // Auto-provision 50 free credits for new users
      if (!credits) {
        const { data: newCredits, error: insertErr } = await supabase
          .from("user_credits")
          .insert({
            user_id: userId,
            balance: 50,
            monthly_credits: 50,
            plan_slug: "free",
          })
          .select()
          .single();

        if (insertErr) {
          console.error("Failed to provision free credits:", insertErr.message);
          credits = { balance: 50, plan_slug: "free", monthly_credits: 50, user_id: userId, updated_at: new Date().toISOString(), credits_reset_at: new Date().toISOString() };
        } else {
          credits = newCredits;
          // Log the initial grant
          await supabase.from("credit_transactions").insert({
            user_id: userId,
            amount: 50,
            action: "grant",
            feature: "free_tier_signup",
          });
        }
      }

      // The plans/subscriptions/usage tables are the authority for limits and AI credits.
      const { data: planUsage } = await supabase.rpc("plan_usage", { _uid: userId });
      if (planUsage?.plan) {
        const limit = Number(planUsage.plan.monthly_ai_credits) || 0;
        const used = Number(planUsage.usage?.ai_credits_used) || 0;
        credits = { ...credits, balance: Math.max(0, limit - used), monthly_credits: limit, plan_slug: planUsage.plan.id, credits_reset_at: planUsage.period_start };
      }

      const { data: activeSub } = await supabase
        .from("user_subscriptions")
        .select("id, plan_id, status, starts_at, expires_at")
        .eq("user_id", userId)
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      let planInfo = null;
      if (activeSub) {
        const { data: plan } = await supabase
          .from("subscription_plans")
          .select("name, slug, features, limits")
          .eq("id", activeSub.plan_id)
          .single();
        planInfo = plan;
      }

      // The auto-renewing Pro subscription, if any (state is written only by the webhook).
      const { data: billing } = await supabase
        .from("razorpay_subscriptions")
        .select("status, current_end, cancel_at_cycle_end, created_at")
        .eq("user_id", userId)
        .in("status", ["authenticated", "active", "pending"])
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      return jsonRes({
        credits,
        subscription: activeSub ? { ...activeSub, plan: planInfo } : null,
        plan_usage: planUsage ?? null,
        billing: billing ?? null,
      });
    }
    // ─── DEDUCT CREDITS ──────────────────────────────────────
    if (action === "deduct-credits") {
      // Credits are only ever deducted by the AI functions themselves, atomically on the server.
      // This browser-triggered path no longer changes any balance.
      const { data: planUsage } = await supabase.rpc("plan_usage", { _uid: userId });
      const limit = Number(planUsage?.plan?.monthly_ai_credits) || 0;
      const used = Number(planUsage?.usage?.ai_credits_used) || 0;
      return jsonRes({ success: true, balance: Math.max(0, limit - used), deducted: 0 });
    }

    // ─── CANCEL SUBSCRIPTION ──────────────────────────────────
    // Asks Razorpay to stop renewing. The plan itself changes only when the webhook reports it.
    if (action === "cancel-subscription") {
      const { data: sub, error: subErr } = await supabase
        .from("razorpay_subscriptions")
        .select("id, status, current_end, cancel_at_cycle_end")
        .eq("user_id", userId)
        .in("status", ["authenticated", "active", "pending"])
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (subErr) return errRes("Your subscription could not be loaded. Please try again.", "DB_ERROR", 500);
      if (!sub) return errRes("There is no Pro subscription to cancel on this account.", "NOT_FOUND", 404);
      if (sub.cancel_at_cycle_end) return jsonRes({ success: true, already: true, cancels_at: sub.current_end });

      // A running billing cycle ends at its paid date; one not yet charged ends at once.
      const atCycleEnd = sub.status !== "authenticated";
      await razorpayApi(`subscriptions/${sub.id}/cancel`, { method: "POST", body: { cancel_at_cycle_end: atCycleEnd ? 1 : 0 } });
      const { error: markErr } = await supabase.from("razorpay_subscriptions").update({ cancel_at_cycle_end: true, updated_at: new Date().toISOString() }).eq("id", sub.id);
      if (markErr) console.error("Failed to mark cancellation:", markErr.message);
      return jsonRes({ success: true, cancels_at: atCycleEnd ? sub.current_end : null });
    }

    // ─── REFUND ───────────────────────────────────────────────
    if (action === "refund") {
      // Policy: no refunds. Pro can be cancelled at any time and stays until the paid period ends.
      return errRes("Refunds are not offered. You can cancel Pro at any time and keep it until the end of the paid period.", "REFUNDS_NOT_OFFERED", 400);
      if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
        return errRes("Payment gateway not configured", "GATEWAY_NOT_CONFIGURED", 500);
      }

      const { payment_id } = body;
      if (!payment_id) return errRes("Missing payment_id", "MISSING_FIELD");

      const { data: payment } = await supabase
        .from("payments")
        .select("*")
        .eq("id", payment_id)
        .eq("user_id", userId)
        .maybeSingle();

      if (!payment) return errRes("Payment not found", "NOT_FOUND", 404);
      if (payment.status === "refunded") return errRes("Already refunded", "ALREADY_REFUNDED");

      if (!payment.razorpay_payment_id) {
        return errRes("No Razorpay payment ID found", "NO_PAYMENT_ID");
      }

      const rzRes = await fetch(
        `https://api.razorpay.com/v1/payments/${payment.razorpay_payment_id}/refund`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Basic " + btoa(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`),
          },
          body: JSON.stringify({ amount: payment.amount_inr * 100 }),
        }
      );
      const rzData = await rzRes.json();
      if (!rzRes.ok) return errRes(rzData.error?.description || "Refund failed", "RAZORPAY_ERROR", 500);

      await supabase.from("payments").update({ status: "refunded" }).eq("id", payment_id);

      return jsonRes({ success: true, refund_id: rzData.id });
    }

    // ─── CREATE SUBSCRIPTION (Pro, auto-renewing) ──────────────
    // Creates the Razorpay subscription for checkout. It grants nothing: Pro starts when the webhook confirms payment.
    if (action === "create-subscription") {
      if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
        return errRes("Payments are not set up yet.", "GATEWAY_NOT_CONFIGURED", 500);
      }
      const mode = modeOf(RAZORPAY_KEY_ID);
      const checkout = (id: string) => jsonRes({
        subscription_id: id, razorpay_key_id: RAZORPAY_KEY_ID, plan_name: PRO_PRICE.name,
        amount: PRO_PRICE.amount, currency: PRO_PRICE.currency, period: PRO_PRICE.period,
      });

      const { data: current } = await supabase.from("razorpay_subscriptions").select("id, status")
        .eq("user_id", userId).eq("mode", mode).in("status", ["authenticated", "active", "pending"]).limit(1).maybeSingle();
      if (current) {
        return current.status === "authenticated"
          ? errRes("Your payment is being confirmed. Pro switches on as soon as it clears.", "ACTIVATION_PENDING", 409)
          : errRes("This account already has a Pro subscription.", "ALREADY_SUBSCRIBED", 409);
      }

      // A second click reuses the checkout that was already started.
      const { data: pending } = await supabase.from("razorpay_subscriptions").select("id")
        .eq("user_id", userId).eq("mode", mode).eq("status", "created").maybeSingle();
      if (pending) {
        const remote = await razorpayApi(`subscriptions/${pending.id}`);
        if (remote.status === "created") return checkout(pending.id);
        if (["authenticated", "active", "pending"].includes(remote.status)) {
          return errRes("Your payment was received. Pro switches on as soon as it is confirmed.", "ACTIVATION_PENDING", 409);
        }
        // Ended without payment: record that (grants nothing) and start a new one.
        await supabase.from("razorpay_subscriptions").update({ status: remote.status, updated_at: new Date().toISOString() }).eq("id", pending.id).eq("status", "created");
      }

      // The Razorpay plan is created once per mode and price, then reused.
      const planKey = { tier: PRO_PRICE.tier, mode, amount: PRO_PRICE.amount, currency: PRO_PRICE.currency, period: PRO_PRICE.period };
      let { data: storedPlan } = await supabase.from("razorpay_plans").select("razorpay_plan_id").match(planKey).maybeSingle();
      if (!storedPlan) {
        const rzPlan = await razorpayApi("plans", {
          method: "POST",
          body: { period: PRO_PRICE.period, interval: 1, item: { name: PRO_PRICE.name, amount: PRO_PRICE.amount, currency: PRO_PRICE.currency, description: "SpaceForge Pro, billed monthly" } },
        });
        const { error: planErr } = await supabase.from("razorpay_plans").insert({ ...planKey, razorpay_plan_id: rzPlan.id });
        if (planErr) {
          // Another request stored one first; use that.
          const { data: again } = await supabase.from("razorpay_plans").select("razorpay_plan_id").match(planKey).maybeSingle();
          storedPlan = again ?? { razorpay_plan_id: rzPlan.id };
        } else storedPlan = { razorpay_plan_id: rzPlan.id };
      }

      const rzSub = await razorpayApi("subscriptions", {
        method: "POST",
        body: { plan_id: storedPlan.razorpay_plan_id, total_count: 120, quantity: 1, customer_notify: 1, notes: { user_id: userId, tier: PRO_PRICE.tier } },
      });
      const { error: saveErr } = await supabase.from("razorpay_subscriptions").insert({ id: rzSub.id, user_id: userId, tier: PRO_PRICE.tier, mode, status: "created" });
      if (saveErr) {
        // A checkout was started at the same moment; drop this one and use the stored one.
        await razorpayApi(`subscriptions/${rzSub.id}/cancel`, { method: "POST", body: { cancel_at_cycle_end: 0 } }).catch(() => {});
        const { data: other } = await supabase.from("razorpay_subscriptions").select("id")
          .eq("user_id", userId).eq("mode", mode).eq("status", "created").maybeSingle();
        if (!other) return errRes("Checkout could not be started. Please try again.", "DB_ERROR", 500);
        return checkout(other.id);
      }
      return checkout(rzSub.id);
    }

    // ─── CREATE ORDER ─────────────────────────────────────────
    if (action === "create-order") {
      if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
        return errRes("Payment gateway not configured", "GATEWAY_NOT_CONFIGURED", 500);
      }

      const { plan_slug, is_annual } = body;
      if (!plan_slug) return errRes("Missing plan_slug", "MISSING_FIELD");

      const isTopup = VALID_TOPUP_SLUGS.includes(plan_slug);
      const isPlan = VALID_PLAN_SLUGS.includes(plan_slug);
      if (!isTopup && !isPlan) return errRes("Invalid plan_slug", "INVALID_PLAN");
      // Monthly AI credits now come from the plan; refuse top-ups before any money is taken.
      if (isTopup) return errRes("Credit top-ups are not available. Upgrade your plan for more monthly AI credits.", "TOPUP_UNAVAILABLE", 400);
      // Plans are sold only as the Pro subscription, which the webhook activates.
      return errRes("One-time plan payments are no longer available. Subscribe to Pro from the Pricing page.", "USE_SUBSCRIPTION", 400);

      let amount = 0;
      let planName = "";

      if (isTopup) {
        const { data: topup } = await supabase.from("credit_topups").select("*").eq("slug", plan_slug).single();
        if (!topup) return errRes("Top-up not found", "NOT_FOUND", 404);
        amount = Math.round(topup.price_usd * 100);
        planName = `${topup.name} Top-Up`;
      } else {
        const { data: plan } = await supabase.from("subscription_plans").select("*").eq("slug", plan_slug).single();
        if (!plan) return errRes("Plan not found", "NOT_FOUND", 404);
        amount = Math.round((is_annual ? plan.annual_price_usd : plan.price_usd) * 100);
        planName = plan.name;
      }

      if (amount <= 0) return errRes("Invalid plan for payment", "INVALID_AMOUNT");

      console.log(`Creating order: plan=${plan_slug}, amount=${amount}, user=${userId}`);

      const rzRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Basic " + btoa(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`),
        },
        body: JSON.stringify({ amount, currency: "INR", receipt: `${plan_slug}_${userId.slice(0, 8)}` }),
      });

      const rzOrder = await rzRes.json();
      if (!rzRes.ok) {
        console.error("Razorpay order creation failed:", JSON.stringify(rzOrder));
        return errRes(rzOrder.error?.description || "Failed to create order", "RAZORPAY_ERROR", 500);
      }

      // Record payment
      await supabase.from("payments").insert({
        user_id: userId,
        razorpay_order_id: rzOrder.id,
        amount_inr: Math.round(amount * 0.83),
        status: "created",
      });

      console.log(`Order created: ${rzOrder.id}`);

      return jsonRes({
        order_id: rzOrder.id,
        amount: rzOrder.amount,
        currency: rzOrder.currency,
        razorpay_key_id: RAZORPAY_KEY_ID,
        plan_name: planName,
      });
    }

    // ─── VERIFY PAYMENT ───────────────────────────────────────
    if (action === "verify-payment") {
      if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
        return errRes("Payment gateway not configured", "GATEWAY_NOT_CONFIGURED", 500);
      }

      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan_slug, is_annual } = body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !plan_slug) {
        return errRes("Missing required fields", "MISSING_FIELD");
      }

      // Verify HMAC signature
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw", encoder.encode(RAZORPAY_KEY_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
      );
      const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(`${razorpay_order_id}|${razorpay_payment_id}`));
      const expectedSig = Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("");

      if (expectedSig !== razorpay_signature) {
        console.error("Signature mismatch");
        return errRes("Invalid payment signature", "INVALID_SIGNATURE");
      }

      // Idempotency check
      const { data: existingVerified } = await supabase
        .from("payments")
        .select("id, status")
        .eq("razorpay_payment_id", razorpay_payment_id)
        .eq("status", "captured")
        .maybeSingle();

      if (existingVerified) return jsonRes({ success: true, message: "Payment already verified" });

      const isTopup = VALID_TOPUP_SLUGS.includes(plan_slug);

      if (isTopup) {
        const addCredits = PLAN_CREDITS[plan_slug] || 0;
        const { data: existing } = await supabase.from("user_credits").select("*").eq("user_id", userId).maybeSingle();
        if (existing) {
          await supabase.from("user_credits").update({ balance: existing.balance + addCredits }).eq("user_id", userId);
        } else {
          await supabase.from("user_credits").insert({ user_id: userId, balance: addCredits, plan_slug: "free", monthly_credits: 50 });
        }
        await supabase.from("credit_transactions").insert({ user_id: userId, amount: addCredits, action: "topup", feature: plan_slug });
      } else {
        const { data: plan } = await supabase.from("subscription_plans").select("*").eq("slug", plan_slug).single();
        if (!plan) return errRes("Plan not found", "NOT_FOUND", 404);

        const now = new Date();
        const expiresAt = new Date(now);
        expiresAt.setHours(expiresAt.getHours() + (is_annual ? 8760 : 720));

        await supabase.from("user_subscriptions").insert({
          user_id: userId,
          plan_id: plan.id,
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
          status: "active",
          starts_at: now.toISOString(),
          expires_at: expiresAt.toISOString(),
        });

// The browser callback never changes the plan; only the verified webhook does.

        const monthlyCredits = PLAN_CREDITS[plan_slug] || 50;
        const { data: existing } = await supabase.from("user_credits").select("*").eq("user_id", userId).maybeSingle();
        if (existing) {
          await supabase.from("user_credits").update({ balance: monthlyCredits, plan_slug, monthly_credits: monthlyCredits }).eq("user_id", userId);
        } else {
          await supabase.from("user_credits").insert({ user_id: userId, balance: monthlyCredits, plan_slug, monthly_credits: monthlyCredits });
        }
      }

      // Update payment record
      await supabase
        .from("payments")
        .update({ razorpay_payment_id, status: "captured" })
        .eq("razorpay_order_id", razorpay_order_id);

      console.log(`Payment verified: ${razorpay_payment_id}`);

      return jsonRes({ success: true });
    }

    return errRes("Invalid action", "INVALID_ACTION");
  } catch (err) {
    console.error("Edge function error:", (err as Error).message);
    if (err instanceof RazorpayError) return errRes(err.message, "RAZORPAY_ERROR", 502);
    return errRes((err as Error).message, "INTERNAL_ERROR", 500);
  }
});
