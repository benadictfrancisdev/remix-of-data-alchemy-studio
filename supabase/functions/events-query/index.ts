import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { getVerifiedUserId } from '../_shared/firebaseAuth.ts';
import { getRequestId, traceHeaders, logEvent } from '../_shared/observability.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

interface QueryBody {
  userId?: string;
  userEmail?: string;
  orgId?: string;
  filters?: {
    status?: string[];
    severity?: string[];
    sourceIds?: string[];
    typeKeys?: string[];
    search?: string;
    from?: string;
    to?: string;
  };
  cursor?: { occurred_at: string; id: string } | null;
  limit?: number;
  sort?: 'occurred_at.desc' | 'occurred_at.asc';
}

Deno.serve(async (req) => {
  const rid = getRequestId(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') {
    return json({ success: false, error: 'Method not allowed' }, 405, rid);
  }
  try {
    const body = (await req.json().catch(() => ({}))) as QueryBody;
    const verified = await getVerifiedUserId(req);
    if (!verified) return json({ success: false, error: 'unauthenticated' }, 401, rid);
    const userId = verified.userId;

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    let orgId = body.orgId;
    if (!orgId) {
      const { data: ws } = await admin.rpc('ensure_default_workspace', { _uid: userId, _email: verified.email ?? null });
      orgId = (Array.isArray(ws) ? ws[0] : ws)?.org_id;
    }
    if (!orgId) return json({ success: false, error: 'no_org' }, 400, rid);

    // The organization comes from the request, so the caller must belong to it.
    const { data: membership, error: memberErr } = await admin
      .from('org_members').select('id').eq('org_id', orgId).eq('user_id', userId).maybeSingle();
    if (memberErr) throw memberErr;
    if (!membership) return json({ success: false, error: 'forbidden' }, 403, rid);

    const limit = Math.min(Math.max(body.limit ?? 50, 1), 200);
    const sort = body.sort ?? 'occurred_at.desc';
    const desc = sort.endsWith('desc');

    let q = admin
      .from('events')
      .select('id, occurred_at, ingested_at, event_type_key, status, severity, source_id, entity_id, correlation_id, actor, business_context, metadata')
      .eq('org_id', orgId);

    const f = body.filters ?? {};
    if (f.status?.length) q = q.in('status', f.status);
    if (f.severity?.length) q = q.in('severity', f.severity);
    if (f.sourceIds?.length) q = q.in('source_id', f.sourceIds);
    if (f.typeKeys?.length) q = q.in('event_type_key', f.typeKeys);
    if (f.from) q = q.gte('occurred_at', f.from);
    if (f.to) q = q.lte('occurred_at', f.to);
    if (f.search) q = q.ilike('event_type_key', `%${f.search}%`);

    if (body.cursor?.occurred_at) {
      const op = desc ? 'lt' : 'gt';
      q = q.filter('occurred_at', op, body.cursor.occurred_at);
    }

    q = q.order('occurred_at', { ascending: !desc }).order('id', { ascending: !desc }).limit(limit + 1);

    const { data, error } = await q;
    if (error) throw error;

    const rows = data ?? [];
    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    const last = page[page.length - 1];
    const nextCursor = hasMore && last ? { occurred_at: last.occurred_at, id: last.id } : null;

    return json({ success: true, data: { rows: page, nextCursor, hasMore } }, 200, rid);
  } catch (err) {
    logEvent(rid, 'events-query', 'error', 'unhandled failure', { error: String((err as Error).message ?? err) });
    return json({ success: false, error: String((err as Error).message ?? err) }, 500, rid);
  }
});

function json(p: unknown, status = 200, rid?: string) {
  return new Response(JSON.stringify(p), {
    status,
    headers: { ...corsHeaders, ...(rid ? traceHeaders(rid) : {}), 'Content-Type': 'application/json' },
  });
}
