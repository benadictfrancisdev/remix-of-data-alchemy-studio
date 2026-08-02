/**
 * Shared rate limiting for AI-backed edge functions.
 *
 * Anonymous callers are throttled hard (they cost credits but generate no
 * revenue and can't be traced); signed-in callers get a generous ceiling that
 * only exists to stop runaway scripts.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: string | null;
  retryAfterSeconds: number;
}

const ALLOWED = (limit: number): RateLimitResult => ({
  allowed: true,
  limit,
  remaining: limit,
  resetAt: null,
  retryAfterSeconds: 0,
});

/** Best-effort client IP from the standard proxy headers. */
export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? "unknown";
}

/** SHA-256 so we never store a raw IP address. */
async function hashIdentity(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Consumes one token for `identity` within `scope`.
 * Fails open (allows the request) if the limiter itself errors — the limiter
 * must never take the product down.
 */
export async function checkRateLimit(opts: {
  identity: string;
  scope: string;
  maxRequests: number;
  windowSeconds: number;
}): Promise<RateLimitResult> {
  const { identity, scope, maxRequests, windowSeconds } = opts;
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return ALLOWED(maxRequests);

  try {
    const supabase = createClient(supabaseUrl, serviceKey);
    const { data, error } = await supabase.rpc("consume_ai_rate_limit", {
      _identity_hash: await hashIdentity(identity),
      _scope: scope,
      _max_requests: maxRequests,
      _window_seconds: windowSeconds,
    });
    if (error || !data) {
      console.warn("[RATELIMIT] limiter unavailable, allowing:", error?.message);
      return ALLOWED(maxRequests);
    }
    const row = data as {
      allowed: boolean;
      limit: number;
      remaining: number;
      reset_at: string;
    };
    const resetMs = row.reset_at ? new Date(row.reset_at).getTime() - Date.now() : 0;
    return {
      allowed: row.allowed,
      limit: row.limit,
      remaining: row.remaining,
      resetAt: row.reset_at ?? null,
      retryAfterSeconds: Math.max(1, Math.ceil(resetMs / 1000)),
    };
  } catch (err) {
    console.warn("[RATELIMIT] limiter threw, allowing:", err);
    return ALLOWED(maxRequests);
  }
}

export const rateLimitHeaders = (r: RateLimitResult): Record<string, string> => ({
  "X-RateLimit-Limit": String(r.limit),
  "X-RateLimit-Remaining": String(r.remaining),
  ...(r.resetAt ? { "X-RateLimit-Reset": r.resetAt } : {}),
  ...(r.allowed ? {} : { "Retry-After": String(r.retryAfterSeconds) }),
});
