
-- =====================================================================
-- Layer 1 — Universal Event Engine
-- =====================================================================

-- Enums
DO $$ BEGIN CREATE TYPE public.org_role AS ENUM ('owner','admin','editor','viewer'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE public.event_status AS ENUM ('pending','processing','processed','failed','skipped'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE public.event_severity AS ENUM ('info','warn','error','critical'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE public.source_kind AS ENUM ('erp','crm','finance','hrms','pos','marketing','iot','api','csv','excel','sql','mongodb','postgres','webhook','other'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE public.source_status AS ENUM ('connected','degraded','disconnected','error','pending'); EXCEPTION WHEN duplicate_object THEN null; END $$;

-- =====================================================================
-- Tenants
-- =====================================================================
CREATE TABLE public.tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  plan text NOT NULL DEFAULT 'free',
  owner_user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tenants TO authenticated;
GRANT ALL ON public.tenants TO service_role;
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

-- =====================================================================
-- Organizations
-- =====================================================================
CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, slug)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.organizations TO authenticated;
GRANT ALL ON public.organizations TO service_role;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

-- =====================================================================
-- Org membership (RBAC binding)
-- =====================================================================
CREATE TABLE public.org_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id text NOT NULL,
  role public.org_role NOT NULL DEFAULT 'viewer',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, user_id)
);
CREATE INDEX idx_org_members_user ON public.org_members(user_id);
CREATE INDEX idx_org_members_org  ON public.org_members(org_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.org_members TO authenticated;
GRANT ALL ON public.org_members TO service_role;
ALTER TABLE public.org_members ENABLE ROW LEVEL SECURITY;

-- =====================================================================
-- Access helpers (SECURITY DEFINER to avoid recursive RLS)
-- =====================================================================
CREATE OR REPLACE FUNCTION public.is_org_member(_uid text, _org uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS(SELECT 1 FROM public.org_members WHERE org_id = _org AND user_id = _uid);
$$;

CREATE OR REPLACE FUNCTION public.has_org_role(_uid text, _org uuid, _roles public.org_role[])
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS(SELECT 1 FROM public.org_members WHERE org_id = _org AND user_id = _uid AND role = ANY(_roles));
$$;

CREATE OR REPLACE FUNCTION public.user_org_ids(_uid text)
RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT org_id FROM public.org_members WHERE user_id = _uid;
$$;

-- Tenant policies: owner has full access; members via any org they belong to can read.
CREATE POLICY "tenants_owner_all" ON public.tenants
  FOR ALL USING (owner_user_id = (auth.uid())::text)
  WITH CHECK (owner_user_id = (auth.uid())::text);

CREATE POLICY "tenants_member_read" ON public.tenants FOR SELECT USING (
  EXISTS(
    SELECT 1 FROM public.organizations o
    JOIN public.org_members m ON m.org_id = o.id
    WHERE o.tenant_id = tenants.id AND m.user_id = (auth.uid())::text
  )
);

-- Organizations policies
CREATE POLICY "orgs_member_read" ON public.organizations FOR SELECT
  USING (public.is_org_member((auth.uid())::text, id));

CREATE POLICY "orgs_admin_write" ON public.organizations FOR ALL
  USING (public.has_org_role((auth.uid())::text, id, ARRAY['owner','admin']::public.org_role[]))
  WITH CHECK (public.has_org_role((auth.uid())::text, id, ARRAY['owner','admin']::public.org_role[]));

CREATE POLICY "orgs_tenant_owner_insert" ON public.organizations FOR INSERT
  WITH CHECK (EXISTS(SELECT 1 FROM public.tenants t WHERE t.id = tenant_id AND t.owner_user_id = (auth.uid())::text));

-- Org members policies
CREATE POLICY "org_members_self_read" ON public.org_members FOR SELECT
  USING (user_id = (auth.uid())::text OR public.is_org_member((auth.uid())::text, org_id));

CREATE POLICY "org_members_admin_write" ON public.org_members FOR ALL
  USING (public.has_org_role((auth.uid())::text, org_id, ARRAY['owner','admin']::public.org_role[]))
  WITH CHECK (public.has_org_role((auth.uid())::text, org_id, ARRAY['owner','admin']::public.org_role[]));

-- =====================================================================
-- Source systems
-- =====================================================================
CREATE TABLE public.source_systems (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  kind public.source_kind NOT NULL,
  name text NOT NULL,
  description text,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  status public.source_status NOT NULL DEFAULT 'pending',
  last_sync_at timestamptz,
  latency_ms integer,
  error_count integer NOT NULL DEFAULT 0,
  events_imported bigint NOT NULL DEFAULT 0,
  health_score integer NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_source_systems_org ON public.source_systems(org_id);
CREATE INDEX idx_source_systems_status ON public.source_systems(status);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.source_systems TO authenticated;
GRANT ALL ON public.source_systems TO service_role;
ALTER TABLE public.source_systems ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sources_member_read" ON public.source_systems FOR SELECT
  USING (public.is_org_member((auth.uid())::text, org_id));
CREATE POLICY "sources_editor_write" ON public.source_systems FOR ALL
  USING (public.has_org_role((auth.uid())::text, org_id, ARRAY['owner','admin','editor']::public.org_role[]))
  WITH CHECK (public.has_org_role((auth.uid())::text, org_id, ARRAY['owner','admin','editor']::public.org_role[]));

-- =====================================================================
-- Event types
-- =====================================================================
CREATE TABLE public.event_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  key text NOT NULL,
  display_name text NOT NULL,
  category text,
  schema jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_types TO authenticated;
GRANT ALL ON public.event_types TO service_role;
ALTER TABLE public.event_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY "event_types_tenant_read" ON public.event_types FOR SELECT USING (
  EXISTS(SELECT 1 FROM public.tenants t WHERE t.id = tenant_id AND (
    t.owner_user_id = (auth.uid())::text
    OR EXISTS(SELECT 1 FROM public.organizations o JOIN public.org_members m ON m.org_id = o.id
              WHERE o.tenant_id = t.id AND m.user_id = (auth.uid())::text)
  ))
);
CREATE POLICY "event_types_tenant_owner_write" ON public.event_types FOR ALL
  USING (EXISTS(SELECT 1 FROM public.tenants t WHERE t.id = tenant_id AND t.owner_user_id = (auth.uid())::text))
  WITH CHECK (EXISTS(SELECT 1 FROM public.tenants t WHERE t.id = tenant_id AND t.owner_user_id = (auth.uid())::text));

-- =====================================================================
-- Entities
-- =====================================================================
CREATE TABLE public.entities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  entity_type text NOT NULL,
  external_id text,
  display_name text,
  attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, entity_type, external_id)
);
CREATE INDEX idx_entities_org_type ON public.entities(org_id, entity_type);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.entities TO authenticated;
GRANT ALL ON public.entities TO service_role;
ALTER TABLE public.entities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "entities_member_read" ON public.entities FOR SELECT
  USING (public.is_org_member((auth.uid())::text, org_id));
CREATE POLICY "entities_editor_write" ON public.entities FOR ALL
  USING (public.has_org_role((auth.uid())::text, org_id, ARRAY['owner','admin','editor']::public.org_role[]))
  WITH CHECK (public.has_org_role((auth.uid())::text, org_id, ARRAY['owner','admin','editor']::public.org_role[]));

-- =====================================================================
-- Events (main stream)
-- =====================================================================
CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  event_type_id uuid REFERENCES public.event_types(id) ON DELETE SET NULL,
  event_type_key text NOT NULL,
  entity_id uuid REFERENCES public.entities(id) ON DELETE SET NULL,
  source_id uuid REFERENCES public.source_systems(id) ON DELETE SET NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  ingested_at timestamptz NOT NULL DEFAULT now(),
  status public.event_status NOT NULL DEFAULT 'pending',
  severity public.event_severity NOT NULL DEFAULT 'info',
  actor jsonb NOT NULL DEFAULT '{}'::jsonb,
  correlation_id uuid,
  parent_event_id uuid REFERENCES public.events(id) ON DELETE SET NULL,
  confidence numeric(4,3),
  business_context jsonb NOT NULL DEFAULT '{}'::jsonb,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  payload_hash text,
  processing_time_ms integer
);
CREATE INDEX idx_events_org_time     ON public.events(org_id, occurred_at DESC);
CREATE INDEX idx_events_tenant_time  ON public.events(tenant_id, occurred_at DESC);
CREATE INDEX idx_events_entity       ON public.events(entity_id);
CREATE INDEX idx_events_correlation  ON public.events(correlation_id);
CREATE INDEX idx_events_status       ON public.events(status);
CREATE INDEX idx_events_severity     ON public.events(severity);
CREATE INDEX idx_events_type_key     ON public.events(event_type_key);
CREATE INDEX idx_events_source       ON public.events(source_id);
CREATE INDEX idx_events_metadata_gin ON public.events USING gin (metadata);
CREATE INDEX idx_events_context_gin  ON public.events USING gin (business_context);
CREATE UNIQUE INDEX idx_events_org_payload_hash ON public.events(org_id, payload_hash) WHERE payload_hash IS NOT NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.events TO authenticated;
GRANT ALL ON public.events TO service_role;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "events_member_read" ON public.events FOR SELECT
  USING (public.is_org_member((auth.uid())::text, org_id));
CREATE POLICY "events_editor_write" ON public.events FOR ALL
  USING (public.has_org_role((auth.uid())::text, org_id, ARRAY['owner','admin','editor']::public.org_role[]))
  WITH CHECK (public.has_org_role((auth.uid())::text, org_id, ARRAY['owner','admin','editor']::public.org_role[]));

-- =====================================================================
-- Event tags
-- =====================================================================
CREATE TABLE public.event_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  tag text NOT NULL,
  UNIQUE (event_id, tag)
);
CREATE INDEX idx_event_tags_tag ON public.event_tags(tag);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_tags TO authenticated;
GRANT ALL ON public.event_tags TO service_role;
ALTER TABLE public.event_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "event_tags_via_event" ON public.event_tags FOR ALL
  USING (EXISTS(SELECT 1 FROM public.events e WHERE e.id = event_id AND public.is_org_member((auth.uid())::text, e.org_id)))
  WITH CHECK (EXISTS(SELECT 1 FROM public.events e WHERE e.id = event_id AND public.has_org_role((auth.uid())::text, e.org_id, ARRAY['owner','admin','editor']::public.org_role[])));

-- =====================================================================
-- Event relations
-- =====================================================================
CREATE TABLE public.event_relations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_event uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  to_event   uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  relation text NOT NULL,
  UNIQUE (from_event, to_event, relation)
);
CREATE INDEX idx_event_relations_from ON public.event_relations(from_event);
CREATE INDEX idx_event_relations_to   ON public.event_relations(to_event);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_relations TO authenticated;
GRANT ALL ON public.event_relations TO service_role;
ALTER TABLE public.event_relations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "event_relations_via_event" ON public.event_relations FOR ALL
  USING (EXISTS(SELECT 1 FROM public.events e WHERE e.id = from_event AND public.is_org_member((auth.uid())::text, e.org_id)))
  WITH CHECK (EXISTS(SELECT 1 FROM public.events e WHERE e.id = from_event AND public.has_org_role((auth.uid())::text, e.org_id, ARRAY['owner','admin','editor']::public.org_role[])));

-- =====================================================================
-- Processing history
-- =====================================================================
CREATE TABLE public.processing_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  stage text NOT NULL,
  status public.event_status NOT NULL,
  latency_ms integer,
  message text,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_processing_history_event ON public.processing_history(event_id, at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.processing_history TO authenticated;
GRANT ALL ON public.processing_history TO service_role;
ALTER TABLE public.processing_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "processing_history_via_event" ON public.processing_history FOR SELECT
  USING (EXISTS(SELECT 1 FROM public.events e WHERE e.id = event_id AND public.is_org_member((auth.uid())::text, e.org_id)));

-- =====================================================================
-- Processing queue
-- =====================================================================
CREATE TABLE public.processing_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  priority smallint NOT NULL DEFAULT 5,
  attempts integer NOT NULL DEFAULT 0,
  next_run_at timestamptz NOT NULL DEFAULT now(),
  locked_by text,
  locked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_processing_queue_run ON public.processing_queue(next_run_at);
GRANT SELECT ON public.processing_queue TO authenticated;
GRANT ALL ON public.processing_queue TO service_role;
ALTER TABLE public.processing_queue ENABLE ROW LEVEL SECURITY;
CREATE POLICY "processing_queue_via_event" ON public.processing_queue FOR SELECT
  USING (EXISTS(SELECT 1 FROM public.events e WHERE e.id = event_id AND public.is_org_member((auth.uid())::text, e.org_id)));

-- =====================================================================
-- Audit log
-- =====================================================================
CREATE TABLE public.event_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  org_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
  actor text NOT NULL,
  action text NOT NULL,
  target_type text NOT NULL,
  target_id text,
  diff jsonb NOT NULL DEFAULT '{}'::jsonb,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_org_at ON public.event_audit_log(org_id, at DESC);
GRANT SELECT ON public.event_audit_log TO authenticated;
GRANT ALL ON public.event_audit_log TO service_role;
ALTER TABLE public.event_audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit_admin_read" ON public.event_audit_log FOR SELECT
  USING (org_id IS NULL OR public.has_org_role((auth.uid())::text, org_id, ARRAY['owner','admin']::public.org_role[]));

-- =====================================================================
-- Saved views
-- =====================================================================
CREATE TABLE public.event_saved_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  org_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
  scope text NOT NULL DEFAULT 'events',
  name text NOT NULL,
  filters jsonb NOT NULL DEFAULT '{}'::jsonb,
  columns jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_shared boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_saved_views_user ON public.event_saved_views(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_saved_views TO authenticated;
GRANT ALL ON public.event_saved_views TO service_role;
ALTER TABLE public.event_saved_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY "saved_views_own_all" ON public.event_saved_views FOR ALL
  USING (user_id = (auth.uid())::text)
  WITH CHECK (user_id = (auth.uid())::text);
CREATE POLICY "saved_views_shared_read" ON public.event_saved_views FOR SELECT
  USING (is_shared = true AND org_id IS NOT NULL AND public.is_org_member((auth.uid())::text, org_id));

-- =====================================================================
-- Alerts
-- =====================================================================
CREATE TABLE public.event_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  query jsonb NOT NULL DEFAULT '{}'::jsonb,
  threshold jsonb NOT NULL DEFAULT '{}'::jsonb,
  channels jsonb NOT NULL DEFAULT '[]'::jsonb,
  enabled boolean NOT NULL DEFAULT true,
  last_triggered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_alerts TO authenticated;
GRANT ALL ON public.event_alerts TO service_role;
ALTER TABLE public.event_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "alerts_member_read" ON public.event_alerts FOR SELECT
  USING (public.is_org_member((auth.uid())::text, org_id));
CREATE POLICY "alerts_admin_write" ON public.event_alerts FOR ALL
  USING (public.has_org_role((auth.uid())::text, org_id, ARRAY['owner','admin']::public.org_role[]))
  WITH CHECK (public.has_org_role((auth.uid())::text, org_id, ARRAY['owner','admin']::public.org_role[]));

-- =====================================================================
-- updated_at triggers
-- =====================================================================
CREATE TRIGGER trg_tenants_updated       BEFORE UPDATE ON public.tenants        FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_orgs_updated          BEFORE UPDATE ON public.organizations  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_sources_updated       BEFORE UPDATE ON public.source_systems FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_entities_updated      BEFORE UPDATE ON public.entities       FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_saved_views_updated   BEFORE UPDATE ON public.event_saved_views FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_alerts_updated        BEFORE UPDATE ON public.event_alerts   FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================================
-- Bootstrap: create default tenant/org for a user on first call
-- =====================================================================
CREATE OR REPLACE FUNCTION public.ensure_default_workspace(_uid text, _email text DEFAULT NULL)
RETURNS TABLE(tenant_id uuid, org_id uuid)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_tenant uuid;
  v_org uuid;
BEGIN
  SELECT id INTO v_tenant FROM public.tenants WHERE owner_user_id = _uid LIMIT 1;
  IF v_tenant IS NULL THEN
    INSERT INTO public.tenants(name, slug, owner_user_id)
    VALUES (COALESCE(_email, 'Workspace'), 'ws-' || substr(md5(_uid), 1, 10), _uid)
    RETURNING id INTO v_tenant;
  END IF;

  SELECT o.id INTO v_org FROM public.organizations o WHERE o.tenant_id = v_tenant ORDER BY o.created_at LIMIT 1;
  IF v_org IS NULL THEN
    INSERT INTO public.organizations(tenant_id, name, slug)
    VALUES (v_tenant, 'Default Organization', 'default')
    RETURNING id INTO v_org;
  END IF;

  INSERT INTO public.org_members(org_id, user_id, role)
  VALUES (v_org, _uid, 'owner')
  ON CONFLICT (org_id, user_id) DO NOTHING;

  tenant_id := v_tenant;
  org_id    := v_org;
  RETURN NEXT;
END;
$$;

GRANT EXECUTE ON FUNCTION public.ensure_default_workspace(text, text) TO authenticated, service_role;
