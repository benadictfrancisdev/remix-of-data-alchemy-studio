CREATE TABLE public.plans (
  id text PRIMARY KEY,
  max_datasets integer,
  max_rows integer,
  monthly_ai_credits integer NOT NULL DEFAULT 0,
  max_dashboards integer,
  max_share_links integer,
  pdf_export boolean NOT NULL DEFAULT false
);
COMMENT ON TABLE public.plans IS 'Plan limits. NULL in a max_* column means unlimited.';
GRANT SELECT ON public.plans TO anon, authenticated;
GRANT ALL ON public.plans TO service_role;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read plans" ON public.plans FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.plans (id, max_datasets, max_rows, monthly_ai_credits, max_dashboards, max_share_links, pdf_export) VALUES
  ('free', 3, 10000, 20, 3, 1, false),
  ('pro', 50, 100000, 500, NULL, 25, true);

CREATE TABLE public.subscriptions (
  user_id text PRIMARY KEY,
  plan_id text NOT NULL REFERENCES public.plans(id),
  status text NOT NULL DEFAULT 'active',
  period_end timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX subscriptions_plan_id_idx ON public.subscriptions (plan_id);
GRANT SELECT ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read their own subscription" ON public.subscriptions FOR SELECT TO authenticated USING (user_id = ((select auth.uid()))::text);
CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.usage (
  user_id text NOT NULL,
  period_start date NOT NULL,
  ai_credits_used integer NOT NULL DEFAULT 0 CHECK (ai_credits_used >= 0),
  PRIMARY KEY (user_id, period_start)
);
GRANT SELECT ON public.usage TO authenticated;
GRANT ALL ON public.usage TO service_role;
ALTER TABLE public.usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read their own usage" ON public.usage FOR SELECT TO authenticated USING (user_id = ((select auth.uid()))::text);

-- The plan an account is on right now: its active, unexpired subscription, otherwise free.
CREATE OR REPLACE FUNCTION public.effective_plan(_uid text)
RETURNS public.plans
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT p.* FROM public.plans p
  WHERE p.id = COALESCE(
    (SELECT s.plan_id FROM public.subscriptions s
      WHERE s.user_id = _uid AND s.status = 'active' AND (s.period_end IS NULL OR s.period_end > now())),
    'free')
$$;

-- Atomic check-and-deduct. The row lock taken by the UPDATE serialises concurrent calls.
CREATE OR REPLACE FUNCTION public.consume_ai_credits(_uid text, _cost integer, _feature text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  _plan public.plans;
  _period date := date_trunc('month', timezone('utc', now()))::date;
  _used integer;
BEGIN
  IF _uid IS NULL OR _uid = '' OR _cost IS NULL OR _cost <= 0 OR _cost > 100 THEN
    RAISE EXCEPTION 'Invalid credit request';
  END IF;
  _plan := public.effective_plan(_uid);
  INSERT INTO public.usage (user_id, period_start, ai_credits_used) VALUES (_uid, _period, 0)
    ON CONFLICT (user_id, period_start) DO NOTHING;
  UPDATE public.usage SET ai_credits_used = ai_credits_used + _cost
    WHERE user_id = _uid AND period_start = _period AND ai_credits_used + _cost <= _plan.monthly_ai_credits
    RETURNING ai_credits_used INTO _used;
  IF NOT FOUND THEN
    SELECT ai_credits_used INTO _used FROM public.usage WHERE user_id = _uid AND period_start = _period;
    RETURN jsonb_build_object('allowed', false, 'plan', _plan.id, 'limit', _plan.monthly_ai_credits, 'used', _used, 'cost', _cost);
  END IF;
  INSERT INTO public.credit_transactions (user_id, amount, action, feature) VALUES (_uid, -_cost, 'deduct', COALESCE(_feature, 'ai'));
  RETURN jsonb_build_object('allowed', true, 'plan', _plan.id, 'limit', _plan.monthly_ai_credits, 'used', _used, 'cost', _cost, 'period_start', _period);
END;
$$;

-- Gives credits back to the month they were taken from when the AI call fails.
CREATE OR REPLACE FUNCTION public.refund_ai_credits(_uid text, _cost integer, _feature text DEFAULT NULL, _period date DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  _p date := COALESCE(_period, date_trunc('month', timezone('utc', now()))::date);
  _before integer;
  _after integer;
BEGIN
  IF _uid IS NULL OR _cost IS NULL OR _cost <= 0 THEN RETURN jsonb_build_object('refunded', 0); END IF;
  SELECT ai_credits_used INTO _before FROM public.usage WHERE user_id = _uid AND period_start = _p FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('refunded', 0); END IF;
  _after := GREATEST(0, _before - _cost);
  UPDATE public.usage SET ai_credits_used = _after WHERE user_id = _uid AND period_start = _p;
  IF _before > _after THEN
    INSERT INTO public.credit_transactions (user_id, amount, action, feature) VALUES (_uid, _before - _after, 'refund', COALESCE(_feature, 'ai'));
  END IF;
  RETURN jsonb_build_object('refunded', _before - _after, 'used', _after);
END;
$$;

-- Plan, limits and current counts for one account.
CREATE OR REPLACE FUNCTION public.plan_usage(_uid text)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  _plan public.plans;
  _period date := date_trunc('month', timezone('utc', now()))::date;
  _sub public.subscriptions;
BEGIN
  _plan := public.effective_plan(_uid);
  SELECT * INTO _sub FROM public.subscriptions WHERE user_id = _uid;
  RETURN jsonb_build_object(
    'plan', to_jsonb(_plan),
    'subscription', CASE WHEN _sub.user_id IS NULL THEN NULL ELSE jsonb_build_object('plan_id', _sub.plan_id, 'status', _sub.status, 'period_end', _sub.period_end) END,
    'period_start', _period,
    'period_end', (_period + interval '1 month')::date,
    'usage', jsonb_build_object(
      'ai_credits_used', COALESCE((SELECT ai_credits_used FROM public.usage WHERE user_id = _uid AND period_start = _period), 0),
      'datasets', (SELECT count(*) FROM public.datasets WHERE user_id = _uid),
      'dashboards', (SELECT count(*) FROM public.dashboards WHERE user_id = _uid),
      'share_links', (SELECT count(*) FROM public.shared_dashboards WHERE user_id = _uid AND is_active AND (expires_at IS NULL OR expires_at > now()))
    )
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.effective_plan(text), public.consume_ai_credits(text, integer, text), public.refund_ai_credits(text, integer, text, date), public.plan_usage(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.effective_plan(text), public.consume_ai_credits(text, integer, text), public.refund_ai_credits(text, integer, text, date), public.plan_usage(text) TO service_role;

-- Limits enforced by the database on every insert, whichever path it comes from.
-- Error text: PLAN_LIMIT:<limit name>:<maximum>:<plan>
CREATE OR REPLACE FUNCTION public.enforce_plan_limit()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  _plan public.plans;
  _count bigint;
BEGIN
  IF NEW.user_id IS NULL OR public.has_role(NEW.user_id, 'admin') THEN RETURN NEW; END IF;
  -- One account's inserts are checked one at a time, so two at once cannot both slip under the limit.
  PERFORM pg_advisory_xact_lock(hashtextextended('plan_limit:' || NEW.user_id, 0));
  _plan := public.effective_plan(NEW.user_id);
  IF TG_TABLE_NAME = 'datasets' THEN
    IF _plan.max_rows IS NOT NULL AND COALESCE(NEW.row_count, 0) > _plan.max_rows THEN
      RAISE EXCEPTION 'PLAN_LIMIT:max_rows:%:%', _plan.max_rows, _plan.id USING ERRCODE = 'P0001';
    END IF;
    IF _plan.max_datasets IS NOT NULL THEN
      SELECT count(*) INTO _count FROM public.datasets WHERE user_id = NEW.user_id;
      IF _count >= _plan.max_datasets THEN
        RAISE EXCEPTION 'PLAN_LIMIT:max_datasets:%:%', _plan.max_datasets, _plan.id USING ERRCODE = 'P0001';
      END IF;
    END IF;
  ELSIF TG_TABLE_NAME = 'dashboards' THEN
    IF _plan.max_dashboards IS NOT NULL THEN
      SELECT count(*) INTO _count FROM public.dashboards WHERE user_id = NEW.user_id;
      IF _count >= _plan.max_dashboards THEN
        RAISE EXCEPTION 'PLAN_LIMIT:max_dashboards:%:%', _plan.max_dashboards, _plan.id USING ERRCODE = 'P0001';
      END IF;
    END IF;
  ELSIF TG_TABLE_NAME = 'shared_dashboards' THEN
    IF _plan.max_share_links IS NOT NULL THEN
      SELECT count(*) INTO _count FROM public.shared_dashboards WHERE user_id = NEW.user_id AND is_active AND (expires_at IS NULL OR expires_at > now());
      IF _count >= _plan.max_share_links THEN
        RAISE EXCEPTION 'PLAN_LIMIT:max_share_links:%:%', _plan.max_share_links, _plan.id USING ERRCODE = 'P0001';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.enforce_plan_limit() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER enforce_plan_limit_datasets BEFORE INSERT ON public.datasets FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit();
CREATE TRIGGER enforce_plan_limit_dashboards BEFORE INSERT ON public.dashboards FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit();
CREATE TRIGGER enforce_plan_limit_shared_dashboards BEFORE INSERT ON public.shared_dashboards FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit();