CREATE OR REPLACE FUNCTION public.consume_ai_credits(_uid text, _cost integer, _feature text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _plan public.plans;
  _period date := date_trunc('month', timezone('utc', now()))::date;
  _used integer;
BEGIN
  IF _uid IS NULL OR _uid = '' OR _cost IS NULL OR _cost <= 0 OR _cost > 100 THEN
    RAISE EXCEPTION 'Invalid credit request';
  END IF;
  -- Admins (role stored by account id in user_roles) are never charged.
  IF public.has_role(_uid, 'admin') THEN
    RETURN jsonb_build_object('allowed', true, 'plan', 'admin', 'limit', NULL, 'used', 0, 'cost', 0, 'period_start', _period);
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
$function$;

CREATE OR REPLACE FUNCTION public.plan_usage(_uid text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _plan public.plans;
  _period date := date_trunc('month', timezone('utc', now()))::date;
  _sub public.subscriptions;
  _admin boolean := public.has_role(_uid, 'admin');
BEGIN
  _plan := public.effective_plan(_uid);
  SELECT * INTO _sub FROM public.subscriptions WHERE user_id = _uid;
  RETURN jsonb_build_object(
    'is_admin', _admin,
    'plan', CASE WHEN _admin THEN jsonb_build_object('id', 'admin', 'max_datasets', NULL, 'max_rows', NULL, 'monthly_ai_credits', NULL, 'max_dashboards', NULL, 'max_share_links', NULL, 'pdf_export', true) ELSE to_jsonb(_plan) END,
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
$function$;