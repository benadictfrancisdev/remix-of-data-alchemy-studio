import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { getVerifiedUserId } from '../_shared/firebaseAuth.ts';
import { getRequestId, traceHeaders, logEvent } from '../_shared/observability.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req) => {
  const rid = getRequestId(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') {
    return json({ success: false, error: 'Method not allowed' }, 405, rid);
  }
  try {
    const body = await req.json().catch(() => ({}));
    const verified = await getVerifiedUserId(req);
    if (!verified) {
      return json({ success: false, error: 'unauthenticated' }, 401, rid);
    }
    const userId = verified.userId;
    const userEmail = verified.email;

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);

    // Ensure workspace
    const { data: ws, error: wsErr } = await admin
      .rpc('ensure_default_workspace', { _uid: userId, _email: userEmail ?? null });
    if (wsErr) throw wsErr;
    const workspace = Array.isArray(ws) ? ws[0] : ws;
    const orgId = workspace?.org_id;
    const tenantId = workspace?.tenant_id;

    const since24h = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const sinceToday = new Date(new Date().setHours(0, 0, 0, 0)).toISOString();
    const since1m = new Date(Date.now() - 60 * 1000).toISOString();

    const [total, today, lastMin, sources, failed] = await Promise.all([
      admin.from('events').select('id', { count: 'exact', head: true }).eq('org_id', orgId),
      admin.from('events').select('id', { count: 'exact', head: true }).eq('org_id', orgId).gte('occurred_at', sinceToday),
      admin.from('events').select('id', { count: 'exact', head: true }).eq('org_id', orgId).gte('occurred_at', since1m),
      admin.from('source_systems').select('id,status,health_score,events_imported,last_sync_at').eq('org_id', orgId),
      admin.from('events').select('id', { count: 'exact', head: true }).eq('org_id', orgId).eq('status', 'failed').gte('occurred_at', since24h),
    ]);

    const srcRows = sources.data ?? [];
    const connectedSources = srcRows.filter((s) => s.status === 'connected').length;
    const avgHealth = srcRows.length
      ? Math.round(srcRows.reduce((a, s) => a + (s.health_score ?? 0), 0) / srcRows.length)
      : 100;

    return json({
      success: true,
      data: {
        workspace: { tenantId, orgId },
        totalEvents: total.count ?? 0,
        eventsToday: today.count ?? 0,
        eventsPerMinute: lastMin.count ?? 0,
        connectedSources,
        totalSources: srcRows.length,
        failedEvents24h: failed.count ?? 0,
        activeStreams: srcRows.filter((s) => s.status === 'connected').length,
        healthScore: avgHealth,
        dataQuality: Math.max(0, 100 - Math.min(100, (failed.count ?? 0))),
        avgProcessingMs: null,
        storageBytes: null,
      },
    });
  } catch (err) {
    logEvent(rid, 'events-stats', 'error', 'unhandled failure', { error: String((err as Error).message ?? err) });
    return json({ success: false, error: String((err as Error).message ?? err) }, 500, rid);
  }
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
