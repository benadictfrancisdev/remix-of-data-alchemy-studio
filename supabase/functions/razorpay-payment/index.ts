import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const PLAN_CREDITS: Record<string, number> = {
  free: 50,
  standard: 500,
  pro: 1500,
  team: 4000,
  enterprise: -1,
  micro: 100,
  power: 500,
  hyper: 2000,
  stellar: 10000,
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const RAZORPAY_KEY_ID = Deno.env.get("RAZORPAY_KEY_ID");
    const RAZORPAY_KEY_SECRET = Deno.env.get("RAZORPAY_KEY_SECRET");

    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      return new Response(JSON.stringify({ error: "Payment gateway not configured" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authErr } = await userClient.auth.getUser();
    if (authErr || !user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const body = await req.json();
    const { action } = body;

    if (action === "create-order") {
      const { plan_slug, is_annual } = body;

      // Look up plan or topup
      let amount = 0;
      let planName = "";
      const isTopup = ["micro", "power", "hyper", "stellar"].includes(plan_slug);

      if (isTopup) {
        const { data: topup } = await supabase.from("credit_topups").select("*").eq("slug", plan_slug).single();
        if (!topup) return new Response(JSON.stringify({ error: "Top-up not found" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        amount = Math.round(topup.price_usd * 100); // cents
        planName = `${topup.name} Top-Up`;
      } else {
        const { data: plan } = await supabase.from("subscription_plans").select("*").eq("slug", plan_slug).single();
        if (!plan) return new Response(JSON.stringify({ error: "Plan not found" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        amount = Math.round((is_annual ? plan.annual_price_usd : plan.price_usd) * 100);
        planName = plan.name;
      }

      if (amount <= 0) return new Response(JSON.stringify({ error: "Invalid plan for payment" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

      // Create Razorpay order
      const rzRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Basic " + btoa(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`),
        },
        body: JSON.stringify({ amount, currency: "USD", receipt: `${plan_slug}_${user.id.slice(0, 8)}` }),
      });

      const rzOrder = await rzRes.json();
      if (!rzRes.ok) return new Response(JSON.stringify({ error: "Failed to create order" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });

      return new Response(JSON.stringify({
        order_id: rzOrder.id,
        amount: rzOrder.amount,
        currency: rzOrder.currency,
        razorpay_key_id: RAZORPAY_KEY_ID,
        plan_name: planName,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "verify-payment") {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan_slug, is_annual } = body;

      // Verify signature
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw", encoder.encode(RAZORPAY_KEY_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
      );
      const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(`${razorpay_order_id}|${razorpay_payment_id}`));
      const expectedSig = Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("");

      if (expectedSig !== razorpay_signature) {
        return new Response(JSON.stringify({ error: "Invalid signature" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const isTopup = ["micro", "power", "hyper", "stellar"].includes(plan_slug);

      if (isTopup) {
        // Add credits
        const addCredits = PLAN_CREDITS[plan_slug] || 0;
        const { data: existing } = await supabase.from("user_credits").select("*").eq("user_id", user.id).maybeSingle();
        if (existing) {
          await supabase.from("user_credits").update({ balance: existing.balance + addCredits }).eq("user_id", user.id);
        } else {
          await supabase.from("user_credits").insert({ user_id: user.id, balance: addCredits, plan_slug: "free", monthly_credits: 50 });
        }
        await supabase.from("credit_transactions").insert({ user_id: user.id, amount: addCredits, action: "topup", feature: plan_slug });
      } else {
        // Activate subscription
        const { data: plan } = await supabase.from("subscription_plans").select("*").eq("slug", plan_slug).single();
        if (!plan) return new Response(JSON.stringify({ error: "Plan not found" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

        const now = new Date();
        const expiresAt = new Date(now);
        expiresAt.setHours(expiresAt.getHours() + (is_annual ? 8760 : 720));

        await supabase.from("user_subscriptions").insert({
          user_id: user.id,
          plan_id: plan.id,
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
          status: "active",
          starts_at: now.toISOString(),
          expires_at: expiresAt.toISOString(),
        });

        const monthlyCredits = PLAN_CREDITS[plan_slug] || 50;
        const { data: existing } = await supabase.from("user_credits").select("*").eq("user_id", user.id).maybeSingle();
        if (existing) {
          await supabase.from("user_credits").update({ balance: monthlyCredits, plan_slug, monthly_credits: monthlyCredits }).eq("user_id", user.id);
        } else {
          await supabase.from("user_credits").insert({ user_id: user.id, balance: monthlyCredits, plan_slug, monthly_credits: monthlyCredits });
        }

        await supabase.from("payments").insert({
          user_id: user.id,
          razorpay_order_id,
          razorpay_payment_id,
          amount_inr: Math.round((is_annual ? plan.annual_price_usd : plan.price_usd) * 83),
          status: "captured",
        });
      }

      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
