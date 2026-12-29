// Razorpay webhook: the only place that turns Pro on or off.
// 1. The signature is checked against RAZORPAY_WEBHOOK_SECRET before anything is read.
// 2. Each delivery is recorded by its event id; one already processed is acknowledged and skipped.
// 3. The subscription's current state is read from Razorpay and applied as a whole, so repeated
//    or out-of-order deliveries end in the same result.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { accessFor, razorpayApi, verifyWebhookSignature, webhookEventId } from "../_shared/razorpaySubscription.ts";

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

/** Reads the subscription from Razorpay and stores its state and the account's plan together. */
async function syncSubscription(db: any, id: string) {
  const sub = await razorpayApi(`subscriptions/${id}`);
  const access = accessFor(sub.status, sub.current_end, Date.now());
  const { data, error } = await db.rpc("apply_razorpay_subscription", {
    _id: id, _status: sub.status,
    _current_end: sub.current_end ? new Date(sub.current_end * 1000).toISOString() : null,
    _grants: access.grants, _period_end: access.periodEnd,
  });
  if (error) throw new Error(`apply failed: ${error.message}`);
  console.log(`[razorpay-webhook] ${id} is ${sub.status}; pro=${access.grants}`);
  return data;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ success: false, error: "Method not allowed" }, 405);

  const secret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET");
  if (!secret) {
    console.error("[razorpay-webhook] RAZORPAY_WEBHOOK_SECRET is not set");
    return reply({ success: false, error: "Webhook not configured" }, 500);
  }
  const rawBody = await req.text();
  if (!(await verifyWebhookSignature(rawBody, req.headers.get("x-razorpay-signature"), secret))) {
    console.error("[razorpay-webhook] signature rejected");
    return reply({ success: false, error: "Invalid signature" }, 401);
  }

  try {
    const payload = JSON.parse(rawBody);
    const event = String(payload.event ?? "");
    const subEntity = payload.payload?.subscription?.entity;
    const payEntity = payload.payload?.payment?.entity;
    const eventId = await webhookEventId(req.headers.get("x-razorpay-event-id"), rawBody);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    // Record the delivery; a repeat finds the existing row.
    const { error: logErr } = await db.from("razorpay_webhook_events")
      .upsert({ event_id: eventId, event, subscription_id: subEntity?.id ?? null }, { onConflict: "event_id", ignoreDuplicates: true });
    if (logErr) throw new Error(`event log failed: ${logErr.message}`);
    const { data: seen, error: seenErr } = await db.from("razorpay_webhook_events").select("processed_at").eq("event_id", eventId).maybeSingle();
    if (seenErr) throw new Error(`event lookup failed: ${seenErr.message}`);
    if (seen?.processed_at) return reply({ success: true, duplicate: true });

    if (event.startsWith("subscription.") && subEntity?.id) {
      const { data: known, error } = await db.from("razorpay_subscriptions").select("id, user_id").eq("id", subEntity.id).maybeSingle();
      if (error) throw new Error(`subscription lookup failed: ${error.message}`);
      if (known) {
        await syncSubscription(db, known.id);
        if (event === "subscription.charged" && payEntity?.id) {
          // One row per payment id; a repeat is ignored by the unique index.
          const { error: payErr } = await db.from("payments").upsert({
            user_id: known.user_id, razorpay_order_id: payEntity.order_id ?? `sub_${known.id}`,
            razorpay_payment_id: payEntity.id, amount_inr: Math.round(Number(payEntity.amount ?? 0) / 100), status: "captured",
            metadata: { currency: payEntity.currency ?? "INR", razorpay_subscription_id: known.id },
          }, { onConflict: "razorpay_payment_id", ignoreDuplicates: true });
          if (payErr) throw new Error(`payment record failed: ${payErr.message}`);
        }
      }
    } else if (event === "payment.captured" && payEntity?.order_id) {
      await db.from("payments").update({ razorpay_payment_id: payEntity.id, status: "captured" }).eq("razorpay_order_id", payEntity.order_id).neq("status", "refunded");
    } else if (event === "payment.failed" && payEntity?.order_id) {
      await db.from("payments").update({ status: "failed" }).eq("razorpay_order_id", payEntity.order_id).eq("status", "created");
    }

    await db.from("razorpay_webhook_events").update({ processed_at: new Date().toISOString() }).eq("event_id", eventId);
    return reply({ success: true });
  } catch (err) {
    // 5xx makes Razorpay deliver the event again; the delivery stays unprocessed.
    console.error("[razorpay-webhook] error:", err instanceof Error ? err.message : err);
    return reply({ success: false, error: "Webhook processing failed" }, 500);
  }
});
