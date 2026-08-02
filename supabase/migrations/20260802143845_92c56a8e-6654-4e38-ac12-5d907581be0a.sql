-- 1. AI rate limiting -------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ai_rate_limit (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  identity_hash TEXT NOT NULL,
  scope TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT ai_rate_limit_unique UNIQUE (identity_hash, scope, window_start)
);

CREATE INDEX IF NOT EXISTS idx_ai_rate_limit_window ON public.ai_rate_limit (window_start);

-- Only edge functions (service role) touch this table. No anon/authenticated grants.
GRANT ALL ON public.ai_rate_limit TO service_role;

ALTER TABLE public.ai_rate_limit ENABLE ROW LEVEL SECURITY;

CREATE POLICY "service role manages ai rate limit"
  ON public.ai_rate_limit FOR ALL
  TO service_role
  USING (true) WITH CHECK (true);

-- Atomic consume-one-token helper.
CREATE OR REPLACE FUNCTION public.consume_ai_rate_limit(
  _identity_hash TEXT,
  _scope TEXT,
  _max_requests INTEGER,
  _window_seconds INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _bucket TIMESTAMPTZ;
  _count INTEGER;
BEGIN
  -- Align to a fixed window so concurrent callers share the same bucket row.
  _bucket := to_timestamp(floor(extract(epoch FROM now()) / _window_seconds) * _window_seconds);

  INSERT INTO public.ai_rate_limit (identity_hash, scope, window_start, request_count)
  VALUES (_identity_hash, _scope, _bucket, 1)
  ON CONFLICT (identity_hash, scope, window_start)
  DO UPDATE SET request_count = public.ai_rate_limit.request_count + 1,
                updated_at = now()
  RETURNING request_count INTO _count;

  -- Opportunistic cleanup of old buckets (cheap, indexed).
  DELETE FROM public.ai_rate_limit
   WHERE window_start < now() - INTERVAL '1 day';

  RETURN jsonb_build_object(
    'allowed', _count <= _max_requests,
    'count', _count,
    'limit', _max_requests,
    'remaining', GREATEST(_max_requests - _count, 0),
    'reset_at', _bucket + make_interval(secs => _window_seconds)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.consume_ai_rate_limit(TEXT, TEXT, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_ai_rate_limit(TEXT, TEXT, INTEGER, INTEGER) TO service_role;

-- 2. Dashboards: prevent ownership/dataset reassignment on update -------------
DROP POLICY IF EXISTS "update editable dashboards" ON public.dashboards;

CREATE POLICY "update editable dashboards"
  ON public.dashboards FOR UPDATE
  USING (can_edit_dashboard(id, (auth.uid())::text))
  WITH CHECK (can_edit_dashboard(id, (auth.uid())::text));