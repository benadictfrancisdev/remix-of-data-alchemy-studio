import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { getVerifiedUserId } from '../_shared/firebaseAuth.ts';
import { getRequestId, traceHeaders, logEvent } from '../_shared/observability.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

interface IngestEvent {
  event_type_key: string;
  occurred_at?: string;
  status?: string;
  severity?: string;
  source_id?: string;
  entity_external_id?: string;
  entity_type?: string;
  actor?: Record<string, unknown>;
  correlation_id?: string;
  business_context?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  tags?: string[];
}

Deno.serve(async (req) => {
  const rid = getRequestId(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') {
    return json({ success: false, error: 'Method not allowed' }, 405, rid);
  }
  try {
    const body = await req.json();
    const verified = await getVerifiedUserId(req);
    if (!verified) return json({ success: false, error: 'unauthenticated' }, 401, rid);
    const userId = verified.userId;
    const events = (body.events ?? []) as IngestEvent[];
    if (!Array.isArray(events) || !events.length) return json({ success: false, error: 'no_events' }, 400, rid);

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const { data: ws } = await admin.rpc('ensure_default_workspace', { _uid: userId, _email: verified.email ?? null });
    const workspace = Array.isArray(ws) ? ws[0] : ws;
    const orgId = workspace?.org_id;
    const tenantId = workspace?.tenant_id;
    if (!orgId || !tenantId) return json({ success: false, error: 'no_workspace' }, 400, rid);

    const rows = events.slice(0, 1000).map((e) => ({
      tenant_id: tenantId,
      org_id: orgId,
      event_type_key: e.event_type_key,
      occurred_at: e.occurred_at ?? new Date().toISOString(),
      status: e.status ?? 'processed',
      severity: e.severity ?? 'info',
      source_id: e.source_id ?? null,
      actor: e.actor ?? {},
      correlation_id: e.correlation_id ?? null,
      business_context: e.business_context ?? {},
      metadata: e.metadata ?? {},
    }));

    const { data, error } = await admin.from('events').insert(rows).select('id');
    if (error) throw error;

    return json({ success: true, data: { inserted: data?.length ?? 0 } }, 200, rid);
  } catch (err) {
    logEvent(rid, 'events-ingest', 'error', 'unhandled failure', { error: String((err as Error).message ?? err) });
    return json({ success: false, error: String((err as Error).message ?? err) }, 500, rid);
  }
});

function json(p: unknown, status = 200, rid?: string) {
  return new Response(JSON.stringify(p), {
    status,
    headers: { ...corsHeaders, ...(rid ? traceHeaders(rid) : {}), 'Content-Type': 'application/json' },
  });
}
