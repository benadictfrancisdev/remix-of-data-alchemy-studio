-- Shared dashboards table
CREATE TABLE public.shared_dashboards (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id text NOT NULL,
  share_token text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  dataset_name text,
  snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  password_hash text,
  is_password_protected boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  expires_at timestamp with time zone,
  view_count integer NOT NULL DEFAULT 0,
  last_viewed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX idx_shared_dashboards_token ON public.shared_dashboards(share_token);
CREATE INDEX idx_shared_dashboards_user ON public.shared_dashboards(user_id);

ALTER TABLE public.shared_dashboards ENABLE ROW LEVEL SECURITY;

-- Owner policies
CREATE POLICY "Users can view own shares"
ON public.shared_dashboards FOR SELECT
TO authenticated
USING ((auth.uid())::text = user_id);

CREATE POLICY "Users can create own shares"
ON public.shared_dashboards FOR INSERT
TO authenticated
WITH CHECK ((auth.uid())::text = user_id);

CREATE POLICY "Users can update own shares"
ON public.shared_dashboards FOR UPDATE
TO authenticated
USING ((auth.uid())::text = user_id);

CREATE POLICY "Users can delete own shares"
ON public.shared_dashboards FOR DELETE
TO authenticated
USING ((auth.uid())::text = user_id);

CREATE POLICY "Service role full access on shared_dashboards"
ON public.shared_dashboards FOR ALL
TO service_role
USING (true) WITH CHECK (true);

-- Public read via security-definer function (no direct anon SELECT to avoid leaking password_hash)
CREATE OR REPLACE FUNCTION public.get_shared_dashboard(p_token text)
RETURNS TABLE (
  id uuid,
  title text,
  description text,
  dataset_name text,
  snapshot jsonb,
  is_password_protected boolean,
  expires_at timestamp with time zone,
  created_at timestamp with time zone
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, title, description, dataset_name, snapshot, is_password_protected, expires_at, created_at
  FROM public.shared_dashboards
  WHERE share_token = p_token
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > now())
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_shared_dashboard(text) TO anon, authenticated;

CREATE TRIGGER update_shared_dashboards_updated_at
BEFORE UPDATE ON public.shared_dashboards
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();