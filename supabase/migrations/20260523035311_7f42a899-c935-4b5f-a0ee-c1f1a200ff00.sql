
CREATE TABLE IF NOT EXISTS public.share_view_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  share_id uuid NOT NULL,
  ip_hash text NOT NULL,
  ua_hash text,
  is_bot boolean NOT NULL DEFAULT false,
  viewed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS share_view_log_share_ip_idx
  ON public.share_view_log (share_id, ip_hash, viewed_at DESC);

CREATE INDEX IF NOT EXISTS share_view_log_viewed_at_idx
  ON public.share_view_log (viewed_at);

ALTER TABLE public.share_view_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages share_view_log"
  ON public.share_view_log
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
