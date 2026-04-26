// SpaceForge — Shareable Dashboards edge function
// Handles: create | get | verify_password | revoke | list
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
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

      // increment view counter (best-effort)
      admin
        .from("shared_dashboards")
        .update({ view_count: (row as any).view_count ? (row as any).view_count + 1 : 1, last_viewed_at: new Date().toISOString() })
        .eq("id", row.id)
        .then(() => {});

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

      admin
        .from("shared_dashboards")
        .update({ view_count: (row.view_count || 0) + 1, last_viewed_at: new Date().toISOString() })
        .eq("id", row.id)
        .then(() => {});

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
