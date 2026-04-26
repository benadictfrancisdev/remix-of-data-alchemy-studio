-- Live Data Connectors
CREATE TABLE public.live_connectors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  name text NOT NULL,
  source_type text NOT NULL, -- google_sheets|postgresql|mysql|airtable|shopify|aws_s3|aws_rds|aws_redshift|rest_api|webhook
  config jsonb NOT NULL DEFAULT '{}'::jsonb,           -- non-secret fields
  encrypted_secrets text,                              -- AES-256-GCM encrypted JSON of secrets
  webhook_token text UNIQUE,                           -- for webhook source_type
  schedule text NOT NULL DEFAULT 'manual',             -- manual|hourly|daily|weekly
  next_run_at timestamptz,
  last_run_at timestamptz,
  last_status text NOT NULL DEFAULT 'idle',            -- idle|success|failed|running
  last_error text,
  last_row_count integer DEFAULT 0,
  dataset_id uuid,                                     -- linked dataset (if synced)
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_live_connectors_user ON public.live_connectors(user_id);
CREATE INDEX idx_live_connectors_next_run ON public.live_connectors(next_run_at) WHERE is_active = true AND schedule != 'manual';
CREATE INDEX idx_live_connectors_webhook ON public.live_connectors(webhook_token) WHERE webhook_token IS NOT NULL;

ALTER TABLE public.live_connectors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view their connectors" ON public.live_connectors
  FOR SELECT USING (public.is_owner(user_id));
CREATE POLICY "Users create their connectors" ON public.live_connectors
  FOR INSERT WITH CHECK (public.is_owner(user_id));
CREATE POLICY "Users update their connectors" ON public.live_connectors
  FOR UPDATE USING (public.is_owner(user_id));
CREATE POLICY "Users delete their connectors" ON public.live_connectors
  FOR DELETE USING (public.is_owner(user_id));

-- Run logs
CREATE TABLE public.live_connector_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connector_id uuid NOT NULL REFERENCES public.live_connectors(id) ON DELETE CASCADE,
  user_id text NOT NULL,
  status text NOT NULL,               -- success|failed|running
  row_count integer DEFAULT 0,
  duration_ms integer,
  error text,
  triggered_by text DEFAULT 'manual', -- manual|schedule|webhook
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_live_connector_runs_connector ON public.live_connector_runs(connector_id, created_at DESC);
CREATE INDEX idx_live_connector_runs_user ON public.live_connector_runs(user_id, created_at DESC);

ALTER TABLE public.live_connector_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view their runs" ON public.live_connector_runs
  FOR SELECT USING (public.is_owner(user_id));
CREATE POLICY "Users insert their runs" ON public.live_connector_runs
  FOR INSERT WITH CHECK (public.is_owner(user_id));

-- updated_at trigger
CREATE TRIGGER live_connectors_set_updated_at
  BEFORE UPDATE ON public.live_connectors
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Public lookup for webhook routing (security definer; no secrets returned)
CREATE OR REPLACE FUNCTION public.get_connector_by_webhook_token(p_token text)
RETURNS TABLE (id uuid, user_id text, name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id, user_id, name FROM public.live_connectors
  WHERE webhook_token = p_token AND is_active = true LIMIT 1;
$$;