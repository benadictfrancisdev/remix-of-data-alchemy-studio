// SpaceForge — Shareable Dashboards edge function
// Public: get | verify_password. Verified owner only: create | list | revoke | delete.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { z } from "npm:zod@3.23.8";
import { planLimitBody } from "../_shared/planCredits.ts";
import { getVerifiedUserId } from "../_shared/firebaseAuth.ts";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "../_shared/rateLimit.ts";
import { hasRawRows, sanitizeSnapshot } from "./snapshot.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version, x-request-id",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, ...extra, "Content-Type": "application/json" },
  });

const MAX_SNAPSHOT_BYTES = 200_000;
const MIN_PASSWORD = 8;
const PBKDF2_ROUNDS = 100_000;

const hex = (bytes: Uint8Array) => Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
const unhex = (s: string) => new Uint8Array((s.match(/../g) ?? []).map((b) => parseInt(b, 16)));

async function pbkdf2(password: string, salt: Uint8Array, rounds: number): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds }, key, 256);
  return hex(new Uint8Array(bits));
}
/** Salted, slow hash: `pbkdf2$<rounds>$<salt>$<hash>`. */
async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${PBKDF2_ROUNDS}$${hex(salt)}$${await pbkdf2(password, salt, PBKDF2_ROUNDS)}`;
}
function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function passwordMatches(password: string, stored: string | null): Promise<boolean> {
  if (!stored) return false;
  const parts = stored.split("$");
  if (parts.length === 4 && parts[0] === "pbkdf2") {
    return sameText(await pbkdf2(password, unhex(parts[2]), Number(parts[1]) || PBKDF2_ROUNDS), parts[3]);
  }
  return sameText(await sha256(password), stored); // links protected before salted hashes
}

const tokenField = z.string().min(8).max(128).regex(/^[A-Za-z0-9_-]+$/);
const bodySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("get"), token: tokenField }),
  z.object({ action: z.literal("verify_password"), token: tokenField, password: z.string().min(1).max(200) }),
  z.object({
    action: z.literal("create"),
    title: z.string().trim().min(1).max(160).optional(),
    description: z.string().max(500).nullish(),
    dataset_name: z.string().max(200).nullish(),
    snapshot: z.record(z.unknown()),
    password: z.string().min(MIN_PASSWORD).max(200).nullish(),
    expires_in_days: z.number().int().min(1).max(365).nullish(),
  }),
  z.object({ action: z.literal("list") }),
  z.object({ action: z.literal("revoke"), id: z.string().uuid() }),
  z.object({ action: z.literal("delete"), id: z.string().uuid() }),
]);

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(SUPABASE_URL, SERVICE_KEY);

// Dedupe window: don't double-count same IP within 30 minutes.
const DEDUPE_WINDOW_MIN = 30;
// Per-IP hard limit (per share) inside the window — blocks naive amplification.
const PER_IP_WINDOW_MAX = 3;

const BOT_UA = /(bot|spider|crawler|crawling|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|slackbot|preview|monitor|pingdom|uptimerobot|headlesschrome|phantomjs|puppeteer|playwright|curl|wget|python-requests|axios|node-fetch|go-http-client|httpclient|ruby|java\/)/i;

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function makeToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function extractClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for") || "";
  const first = xff.split(",")[0]?.trim();
  return (
    first ||
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

/**
 * Returns true if the view counted (not a bot, not already counted recently
 * by the same IP, under the per-IP cap). Logs every attempt.
 */
async function maybeIncrementViewCount(
  req: Request,
  share: { id: string; view_count: number | null },
): Promise<boolean> {
  try {
    const ua = req.headers.get("user-agent") || "";
    const isBot = !ua || BOT_UA.test(ua);
    const ip = extractClientIp(req);
    const ipHash = await sha256(`v1:${ip}`);
    const uaHash = ua ? (await sha256(ua)).slice(0, 32) : null;

    // Always log the attempt (bot or not) for audit.
    admin
      .from("share_view_log")
      .insert({ share_id: share.id, ip_hash: ipHash, ua_hash: uaHash, is_bot: isBot })
      .then(() => {});

    if (isBot) return false;

    const since = new Date(Date.now() - DEDUPE_WINDOW_MIN * 60 * 1000).toISOString();
    const { count } = await admin
      .from("share_view_log")
      .select("id", { count: "exact", head: true })
      .eq("share_id", share.id)
      .eq("ip_hash", ipHash)
      .eq("is_bot", false)
      .gte("viewed_at", since);

    // Already counted by this IP in the window, or over per-IP cap.
    if ((count ?? 0) > PER_IP_WINDOW_MAX) return false;
    if ((count ?? 0) >= 1) return false; // dedupe: one count per IP per window

    admin
      .from("shared_dashboards")
      .update({
        view_count: (share.view_count ?? 0) + 1,
        last_viewed_at: new Date().toISOString(),
      })
      .eq("id", share.id)
      .then(() => {});
    return true;
  } catch (err) {
    console.warn("[share-dashboard] view-count guard failed:", err);
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const parsed = bodySchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) {
      return json({ success: false, error: "Invalid request", fields: parsed.error.flatten().fieldErrors }, 400);
    }
    const body = parsed.data;

    // ---------- PUBLIC: get share by token ----------
    if (body.action === "get") {
      const token = body.token;

      const { data, error } = await admin.rpc("get_shared_dashboard", { p_token: token });
      if (error) return json({ success: false, error: error.message }, 500);
      if (!data || (Array.isArray(data) && data.length === 0))
        return json({ success: false, error: "Share not found or expired" }, 404);

      const row = Array.isArray(data) ? data[0] : data;

      // Don't return the snapshot if password-protected; require verify first
      if (row.is_password_protected) {
        return json({
          success: true,
          data: {
            id: row.id,
            title: row.title,
            description: row.description,
            dataset_name: row.dataset_name,
            is_password_protected: true,
            expires_at: row.expires_at,
            created_at: row.created_at,
          },
        });
      }

      // Bot-aware, IP-deduped view increment
      await maybeIncrementViewCount(req, { id: row.id, view_count: (row as any).view_count ?? 0 });

      // Links made before the tiles-only rule still hold dataset rows: never
      // send them, and replace the stored copy the first time the link is opened.
      const snapshot = sanitizeSnapshot(row.snapshot);
      if (hasRawRows(row.snapshot)) {
        const { error: rewriteError } = await admin.from("shared_dashboards").update({ snapshot }).eq("id", row.id);
        if (rewriteError) console.warn("[share-dashboard] could not rewrite stored snapshot:", rewriteError.message);
      }
      return json({ success: true, data: { ...row, snapshot } });
    }

    // ---------- PUBLIC: verify password ----------
    if (body.action === "verify_password") {
      const { token, password } = body;
      // Guessing is limited per visitor and per link, whatever the answer.
      const perVisitor = await checkRateLimit({ identity: `${getClientIp(req)}:${token}`, scope: "share_password", maxRequests: 5, windowSeconds: 900 });
      const perLink = await checkRateLimit({ identity: token, scope: "share_password_link", maxRequests: 30, windowSeconds: 3600 });
      const blocked = !perVisitor.allowed ? perVisitor : !perLink.allowed ? perLink : null;
      if (blocked) {
        return json({ success: false, error: "Too many attempts. Try again later.", code: "RATE_LIMITED" }, 429, rateLimitHeaders(blocked));
      }

      const { data: row, error } = await admin
        .from("shared_dashboards")
        .select("id, title, description, dataset_name, snapshot, password_hash, is_active, expires_at, view_count")
        .eq("share_token", token)
        .maybeSingle();

      if (error || !row) return json({ success: false, error: "Share not found" }, 404);
      if (!row.is_active) return json({ success: false, error: "Share has been disabled" }, 403);
      if (row.expires_at && new Date(row.expires_at) < new Date())
        return json({ success: false, error: "Share has expired" }, 403);

      if (!(await passwordMatches(password, row.password_hash))) return json({ success: false, error: "Incorrect password" }, 401);

      await maybeIncrementViewCount(req, { id: row.id, view_count: row.view_count ?? 0 });

      const { password_hash: _hash, is_active: _active, ...safe } = row;
      return json({ success: true, data: { ...safe, snapshot: sanitizeSnapshot(row.snapshot) } });
    }

    // ---------- AUTHED actions below ----------
    // The caller is whoever a verified sign-in token says it is, never the request body.
    const verified = await getVerifiedUserId(req);
    if (!verified) return json({ success: false, error: "Sign in to manage shared links", code: "UNAUTHORIZED" }, 401);
    const userId = verified.userId;

    if (body.action === "create") {
      const title = body.title || "Shared Dashboard";
      const description = body.description || null;
      const dataset_name = body.dataset_name || null;
      const snapshot = sanitizeSnapshot(body.snapshot);
      if (JSON.stringify(snapshot).length > MAX_SNAPSHOT_BYTES) {
        return json({ success: false, error: "This dashboard is too large to share", code: "SNAPSHOT_TOO_LARGE" }, 413);
      }
      const password = body.password || null;
      const expires_in_days = body.expires_in_days ?? null;

      const share_token = makeToken();
      const password_hash = password ? await hashPassword(password) : null;
      const expires_at = expires_in_days && expires_in_days > 0
        ? new Date(Date.now() + expires_in_days * 24 * 60 * 60 * 1000).toISOString()
        : null;

      const { data, error } = await admin
        .from("shared_dashboards")
        .insert({
          user_id: userId,
          share_token,
          title,
          description,
          dataset_name,
          snapshot,
          password_hash,
          is_password_protected: !!password,
          expires_at,
        })
        .select("id, share_token, title, expires_at, is_password_protected, created_at")
        .single();

      const planLimit = error ? planLimitBody(error.message) : null;
      if (planLimit) return json(planLimit, 402);
      if (error) return json({ success: false, error: error.message }, 500);
      return json({ success: true, data });
    }

    if (body.action === "list") {
      const { data, error } = await admin
        .from("shared_dashboards")
        .select("id, share_token, title, description, dataset_name, is_password_protected, is_active, expires_at, view_count, last_viewed_at, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) return json({ success: false, error: error.message }, 500);
      return json({ success: true, data });
    }

    if (body.action === "revoke") {
      const { data, error } = await admin
        .from("shared_dashboards")
        .update({ is_active: false })
        .eq("id", body.id)
        .eq("user_id", userId)
        .select("id");
      if (error) return json({ success: false, error: error.message }, 500);
      if (!data?.length) return json({ success: false, error: "Link not found", code: "NOT_FOUND" }, 404);
      return json({ success: true });
    }

    if (body.action === "delete") {
      const { data: owned } = await admin.from("shared_dashboards").select("id").eq("id", body.id).eq("user_id", userId).maybeSingle();
      if (!owned) return json({ success: false, error: "Link not found", code: "NOT_FOUND" }, 404);
      await admin.from("share_view_log").delete().eq("share_id", owned.id);
      const { data, error } = await admin
        .from("shared_dashboards")
        .delete()
        .eq("id", body.id)
        .eq("user_id", userId)
        .select("id");
      if (error) return json({ success: false, error: error.message }, 500);
      if (!data?.length) return json({ success: false, error: "Link not found", code: "NOT_FOUND" }, 404);
      return json({ success: true });
    }

    return json({ success: false, error: "Unknown action" }, 400);
  } catch (err) {
    console.error("[share-dashboard] error:", err);
    return json({ success: false, error: err instanceof Error ? err.message : "Server error" }, 500);
  }
});
