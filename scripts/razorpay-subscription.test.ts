import { expect, test, mock } from "bun:test";
import { createHmac } from "node:crypto";
mock.module("@/integrations/supabase/client", () => ({ supabase: {} }));
const { PRO_PRICE, accessFor, verifyWebhookSignature, webhookEventId, modeOf } = await import("../supabase/functions/_shared/razorpaySubscription.ts");
const { PRO_PRICE_INR, DEFAULT_PLANS, planFeatureRows } = await import("../src/lib/planLimits");

const NOW = Date.UTC(2026, 11, 27);
const DAY = 86_400_000;
const sec = (ms: number) => Math.floor(ms / 1000);

test("Pro is charged INR 999 every month, and the page shows the same price", () => {
  expect(PRO_PRICE).toMatchObject({ tier: "pro", amount: 99900, currency: "INR", period: "monthly" });
  expect(PRO_PRICE_INR * 100).toBe(PRO_PRICE.amount);
});

test("a webhook is accepted only with the signature of its exact body", async () => {
  const body = JSON.stringify({ event: "subscription.activated" });
  const good = createHmac("sha256", "whsec").update(body).digest("hex");
  expect(await verifyWebhookSignature(body, good, "whsec")).toBe(true);
  expect(await verifyWebhookSignature(body + " ", good, "whsec")).toBe(false);
  expect(await verifyWebhookSignature(body, good, "other-secret")).toBe(false);
  expect(await verifyWebhookSignature(body, null, "whsec")).toBe(false);
  expect(await verifyWebhookSignature(body, good, undefined)).toBe(false);
  expect(await verifyWebhookSignature(body, "", "whsec")).toBe(false);
});

test("a repeated delivery maps to the same event id", async () => {
  expect(await webhookEventId("evt_1", "a")).toBe("evt_1");
  expect(await webhookEventId(null, "same body")).toBe(await webhookEventId(null, "same body"));
  expect(await webhookEventId(null, "same body")).not.toBe(await webhookEventId(null, "other body"));
});

test("only a paid subscription gives Pro", () => {
  const end = sec(NOW + 20 * DAY);
  expect(accessFor("active", end, NOW).grants).toBe(true);
  expect(accessFor("pending", end, NOW).grants).toBe(true);
  for (const s of ["created", "authenticated", "halted", "paused", "unknown"]) expect(accessFor(s, end, NOW)).toEqual({ grants: false, periodEnd: null });
  expect(new Date(accessFor("active", end, NOW).periodEnd!).getTime()).toBeGreaterThan(end * 1000);
});

test("a cancelled subscription keeps Pro only for time already paid for", () => {
  const future = sec(NOW + 5 * DAY);
  expect(accessFor("cancelled", future, NOW)).toEqual({ grants: true, periodEnd: new Date(future * 1000).toISOString() });
  expect(accessFor("cancelled", sec(NOW - DAY), NOW).grants).toBe(false);
  expect(accessFor("cancelled", null, NOW).grants).toBe(false);
  expect(accessFor("completed", sec(NOW - 1000), NOW).grants).toBe(false);
});

test("test and live keys are told apart", () => {
  expect(modeOf("rzp_live_abc")).toBe("live");
  expect(modeOf("rzp_test_abc")).toBe("test");
});

test("the Pricing page lists the Free and Pro limits", () => {
  const values = (p: "free" | "pro") => planFeatureRows(DEFAULT_PLANS[p]).map((r) => r.value);
  expect(values("free")).toEqual(["3", "Up to 10,000", "20", "3", "1", "Not included"]);
  expect(values("pro")).toEqual(["50", "Up to 100,000", "500", "Unlimited", "25", "Included"]);
});
