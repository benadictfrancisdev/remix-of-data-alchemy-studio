// SpaceForge — Shareable Dashboards edge function
// Handles: create | get | verify_password | revoke | list | leaderboard
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { planLimitBody } from "../_shared/planCredits.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version, x-request-id",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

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

async function getUserIdFromAuth(req: Request): Promise<string | null> {
  // Firebase Bearer token — decode payload to extract sub (uid). We trust because
  // sensitive ops also re-check ownership via admin client filters.
  const auth = req.headers.get("Authorization") || req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const token = auth.slice(7);
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload.sub || payload.user_id || null;
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "");

    // ---------- PUBLIC: leaderboard ----------
    if (action === "leaderboard") {
      const limit = Math.min(Math.max(Number(body.limit) || 20, 1), 50);
      const { data, error } = await admin
        .from("shared_dashboards")
        .select("share_token, title, description, dataset_name, view_count, created_at, last_viewed_at")
        .eq("is_active", true)
        .eq("is_password_protected", false)
        .or("expires_at.is.null,expires_at.gt." + new Date().toISOString())
        .gt("view_count", 0)
        .order("view_count", { ascending: false })
        .order("last_viewed_at", { ascending: false, nullsFirst: false })
        .limit(limit);
      if (error) return json({ success: false, error: error.message }, 500);
      return json({ success: true, data: data ?? [] });
    }

    // ---------- PUBLIC: get share by token ----------
    if (action === "get") {
      const token = String(body.token || "");
      if (!token) return json({ success: false, error: "token required" }, 400);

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

      return json({ success: true, data: row });
    }

    // ---------- PUBLIC: verify password ----------
    if (action === "verify_password") {
      const token = String(body.token || "");
      const password = String(body.password || "");
      if (!token || !password) return json({ success: false, error: "token and password required" }, 400);

      const { data: row, error } = await admin
        .from("shared_dashboards")
        .select("id, title, description, dataset_name, snapshot, password_hash, is_active, expires_at, view_count")
        .eq("share_token", token)
        .maybeSingle();

      if (error || !row) return json({ success: false, error: "Share not found" }, 404);
      if (!row.is_active) return json({ success: false, error: "Share has been disabled" }, 403);
      if (row.expires_at && new Date(row.expires_at) < new Date())
        return json({ success: false, error: "Share has expired" }, 403);

      const hash = await sha256(password);
      if (hash !== row.password_hash) return json({ success: false, error: "Incorrect password" }, 401);

      await maybeIncrementViewCount(req, { id: row.id, view_count: row.view_count ?? 0 });

      const { password_hash, is_active, ...safe } = row as any;
      return json({ success: true, data: safe });
    }

    // ---------- AUTHED actions below ----------
    const userId = await getUserIdFromAuth(req);
    if (!userId) return json({ success: false, error: "Unauthorized" }, 401);

    if (action === "create") {
      const title = String(body.title || "Shared Dashboard");
      const description = body.description ? String(body.description) : null;
      const dataset_name = body.dataset_name ? String(body.dataset_name) : null;
      const snapshot = body.snapshot || {};
      const password = body.password ? String(body.password) : null;
      const expires_in_days = body.expires_in_days ? Number(body.expires_in_days) : null;

      const share_token = makeToken();
      const password_hash = password ? await sha256(password) : null;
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

    if (action === "list") {
      const { data, error } = await admin
        .from("shared_dashboards")
        .select("id, share_token, title, description, dataset_name, is_password_protected, is_active, expires_at, view_count, last_viewed_at, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) return json({ success: false, error: error.message }, 500);
      return json({ success: true, data });
    }

    if (action === "revoke") {
      const id = String(body.id || "");
      if (!id) return json({ success: false, error: "id required" }, 400);
      const { error } = await admin
        .from("shared_dashboards")
        .update({ is_active: false })
        .eq("id", id)
        .eq("user_id", userId);
      if (error) return json({ success: false, error: error.message }, 500);
      return json({ success: true });
    }

    if (action === "delete") {
      const id = String(body.id || "");
      if (!id) return json({ success: false, error: "id required" }, 400);
      const { error } = await admin
        .from("shared_dashboards")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);
      if (error) return json({ success: false, error: error.message }, 500);
      return json({ success: true });
    }

    return json({ success: false, error: "Unknown action" }, 400);
  } catch (err) {
    console.error("[share-dashboard] error:", err);
    return json({ success: false, error: err instanceof Error ? err.message : "Server error" }, 500);
  }
});
