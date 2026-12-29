// Razorpay subscription rules shared by the checkout function and the webhook.
// Pro is granted or removed only by the webhook, after its signature is verified.
// deno-lint-ignore-file no-explicit-any

/** The Pro plan's price. Amount is in the smallest unit (paise for INR). */
export const PRO_PRICE = { tier: "pro", name: "SpaceForge Pro", amount: 99900, currency: "INR", period: "monthly" } as const;
/** Days of access kept after a period ends while Razorpay collects the renewal. */
export const RENEWAL_GRACE_DAYS = 2;

export const modeOf = (keyId: string): "test" | "live" => (keyId.startsWith("rzp_live_") ? "live" : "test");

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");

/** True only when `signature` is the HMAC-SHA256 of the exact request body under the webhook secret. */
export async function verifyWebhookSignature(rawBody: string, signature: string | null, secret: string | undefined): Promise<boolean> {
  if (!signature || !secret) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expected = hex(await crypto.subtle.sign("HMAC", key, enc.encode(rawBody)));
  const given = signature.trim().toLowerCase();
  if (given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

/** A stable id for a webhook delivery: Razorpay's event id, else a hash of the body. */
export async function webhookEventId(headerId: string | null, rawBody: string): Promise<string> {
  if (headerId) return headerId;
  return "body_" + hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(rawBody)));
}

export interface Access { grants: boolean; periodEnd: string | null }
/**
 * Whether a subscription in this Razorpay status gives Pro, and until when.
 * active / pending (a retry is running): yes, to the period end plus a short grace.
 * cancelled / completed / expired: only for time already paid for.
 * created / authenticated / halted / anything else: no.
 */
export function accessFor(status: string, currentEndSec: number | null | undefined, nowMs: number): Access {
  const endMs = typeof currentEndSec === "number" && currentEndSec > 0 ? currentEndSec * 1000 : null;
  if (status === "active" || status === "pending") {
    const until = (endMs ?? nowMs + 31 * 86_400_000) + RENEWAL_GRACE_DAYS * 86_400_000;
    return { grants: true, periodEnd: new Date(until).toISOString() };
  }
  if ((status === "cancelled" || status === "completed" || status === "expired") && endMs !== null && endMs > nowMs) {
    return { grants: true, periodEnd: new Date(endMs).toISOString() };
  }
  return { grants: false, periodEnd: null };
}

export class RazorpayError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Calls the Razorpay API with the keys held in the function's secrets. */
export async function razorpayApi(path: string, init: { method?: string; body?: unknown } = {}): Promise<any> {
  const keyId = Deno.env.get("RAZORPAY_KEY_ID"), keySecret = Deno.env.get("RAZORPAY_KEY_SECRET");
  if (!keyId || !keySecret) throw new RazorpayError(500, "Payments are not set up yet.");
  const res = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: init.method ?? "GET",
    headers: { Authorization: "Basic " + btoa(`${keyId}:${keySecret}`), "Content-Type": "application/json" },
    ...(init.body ? { body: JSON.stringify(init.body) } : {}),
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* non-JSON body */ }
  if (!res.ok) {
    console.error(`[razorpay] ${path} failed [${res.status}]: ${text.slice(0, 500)}`);
    throw new RazorpayError(res.status, data?.error?.description || `Razorpay request failed (${res.status})`);
  }
  return data;
}
