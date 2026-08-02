// health — liveness and readiness probe for the SpaceForge backend.
//
//   GET  ?probe=live   (default)  → process is up
//   GET  ?probe=ready             → up AND database reachable
//
// No authentication: it exposes no user data, only coarse component status.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getRequestId, traceHeaders, logEvent } from "../_shared/observability.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-request-id",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const BOOTED_AT = Date.now();

Deno.serve(async (req) => {
  const rid = getRequestId(req);
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  if (req.method !== "GET" && req.method !== "POST") {
    return new Response(JSON.stringify({ success: false, error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, ...traceHeaders(rid), "Content-Type": "application/json", Allow: "GET, POST, OPTIONS" },
    });
  }

  const url = new URL(req.url);
  const probe = url.searchParams.get("probe") ?? "live";
  const uptime_seconds = Math.round((Date.now() - BOOTED_AT) / 1000);

  if (probe !== "ready") {
    return json(200, rid, { success: true, data: { status: "ok", probe: "live", uptime_seconds } });
  }

  // Readiness: verify the database answers within a bounded time.
  const checks: Record<string, { status: "ok" | "down"; latency_ms: number; error?: string }> = {};
  const started = Date.now();
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("database probe timed out after 3000ms")), 3000)
    );
    const probeQuery = supabase.from("subscription_plans").select("id", { head: true, count: "exact" }).limit(1);
    const { error } = (await Promise.race([probeQuery, timeout])) as { error: { message: string } | null };
    if (error) throw new Error(error.message);
    checks.database = { status: "ok", latency_ms: Date.now() - started };
  } catch (err) {
    checks.database = {
      status: "down",
      latency_ms: Date.now() - started,
      error: err instanceof Error ? err.message : String(err),
    };
  }

  const ready = Object.values(checks).every((c) => c.status === "ok");
  logEvent(rid, "health", ready ? "info" : "error", "readiness probe", { ready, checks });

  return json(ready ? 200 : 503, rid, {
    success: ready,
    data: { status: ready ? "ready" : "degraded", probe: "ready", uptime_seconds, checks },
    ...(ready ? {} : { error: "One or more dependencies are unavailable" }),
  });
});

function json(status: number, rid: string, payload: unknown) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...corsHeaders,
      ...traceHeaders(rid),
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}
