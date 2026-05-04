
-- Roles enum and table
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin','user');
EXCEPTION WHEN duplicate_object THEN null; END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_uid text, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = _uid AND role = _role)
$$;

DROP POLICY IF EXISTS "Users view own roles" ON public.user_roles;
CREATE POLICY "Users view own roles" ON public.user_roles FOR SELECT
  USING (user_id = (auth.uid())::text OR public.has_role((auth.uid())::text,'admin'));

DROP POLICY IF EXISTS "Admins manage roles" ON public.user_roles;
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL
  USING (public.has_role((auth.uid())::text,'admin'))
  WITH CHECK (public.has_role((auth.uid())::text,'admin'));

DROP POLICY IF EXISTS "Service role manages user_roles" ON public.user_roles;
CREATE POLICY "Service role manages user_roles" ON public.user_roles FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Dashboards
CREATE TABLE IF NOT EXISTS public.dashboards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  name text NOT NULL,
  description text,
  dataset_id uuid,
  tiles jsonb NOT NULL DEFAULT '[]'::jsonb,
  layout jsonb NOT NULL DEFAULT '{}'::jsonb,
  filters jsonb NOT NULL DEFAULT '[]'::jsonb,
  theme jsonb NOT NULL DEFAULT '{}'::jsonb,
  calculated_fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_template boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.dashboards ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.dashboard_collaborators (
  dashboard_id uuid NOT NULL REFERENCES public.dashboards(id) ON DELETE CASCADE,
  user_id text NOT NULL,
  role text NOT NULL CHECK (role IN ('viewer','editor','owner')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (dashboard_id, user_id)
);
ALTER TABLE public.dashboard_collaborators ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.can_access_dashboard(_dash uuid, _uid text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS(SELECT 1 FROM public.dashboards WHERE id = _dash AND user_id = _uid)
      OR EXISTS(SELECT 1 FROM public.dashboard_collaborators WHERE dashboard_id = _dash AND user_id = _uid)
      OR public.has_role(_uid,'admin')
$$;

CREATE OR REPLACE FUNCTION public.can_edit_dashboard(_dash uuid, _uid text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS(SELECT 1 FROM public.dashboards WHERE id = _dash AND user_id = _uid)
      OR EXISTS(SELECT 1 FROM public.dashboard_collaborators WHERE dashboard_id = _dash AND user_id = _uid AND role IN ('editor','owner'))
      OR public.has_role(_uid,'admin')
$$;

DROP POLICY IF EXISTS "view accessible dashboards" ON public.dashboards;
CREATE POLICY "view accessible dashboards" ON public.dashboards FOR SELECT
  USING (public.can_access_dashboard(id, (auth.uid())::text));

DROP POLICY IF EXISTS "insert own dashboard" ON public.dashboards;
CREATE POLICY "insert own dashboard" ON public.dashboards FOR INSERT
  WITH CHECK (user_id = (auth.uid())::text);

DROP POLICY IF EXISTS "update editable dashboards" ON public.dashboards;
CREATE POLICY "update editable dashboards" ON public.dashboards FOR UPDATE
  USING (public.can_edit_dashboard(id, (auth.uid())::text));

DROP POLICY IF EXISTS "delete own dashboard" ON public.dashboards;
CREATE POLICY "delete own dashboard" ON public.dashboards FOR DELETE
  USING (user_id = (auth.uid())::text OR public.has_role((auth.uid())::text,'admin'));

DROP POLICY IF EXISTS "service role dashboards" ON public.dashboards;
CREATE POLICY "service role dashboards" ON public.dashboards FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "view own collab rows" ON public.dashboard_collaborators;
CREATE POLICY "view own collab rows" ON public.dashboard_collaborators FOR SELECT
  USING (user_id = (auth.uid())::text
      OR EXISTS(SELECT 1 FROM public.dashboards d WHERE d.id = dashboard_id AND d.user_id = (auth.uid())::text));

DROP POLICY IF EXISTS "owner manages collab" ON public.dashboard_collaborators;
CREATE POLICY "owner manages collab" ON public.dashboard_collaborators FOR ALL
  USING (EXISTS(SELECT 1 FROM public.dashboards d WHERE d.id = dashboard_id AND d.user_id = (auth.uid())::text))
  WITH CHECK (EXISTS(SELECT 1 FROM public.dashboards d WHERE d.id = dashboard_id AND d.user_id = (auth.uid())::text));

DROP POLICY IF EXISTS "service role collab" ON public.dashboard_collaborators;
CREATE POLICY "service role collab" ON public.dashboard_collaborators FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_dashboards_user ON public.dashboards(user_id);
CREATE INDEX IF NOT EXISTS idx_dash_collab_user ON public.dashboard_collaborators(user_id);

DROP TRIGGER IF EXISTS trg_dashboards_updated ON public.dashboards;
CREATE TRIGGER trg_dashboards_updated BEFORE UPDATE ON public.dashboards
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
