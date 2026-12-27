CREATE TABLE public.razorpay_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tier text NOT NULL REFERENCES public.plans(id),
  mode text NOT NULL CHECK (mode IN ('test','live')),
  amount integer NOT NULL,
  currency text NOT NULL,
  period text NOT NULL,
  razorpay_plan_id text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tier, mode, amount, currency, period)
);
GRANT ALL ON public.razorpay_plans TO service_role;
ALTER TABLE public.razorpay_plans ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.razorpay_subscriptions (
  id text PRIMARY KEY,
  user_id text NOT NULL,
  tier text NOT NULL REFERENCES public.plans(id),
  mode text NOT NULL CHECK (mode IN ('test','live')),
  status text NOT NULL DEFAULT 'created',
  current_end timestamptz,
  cancel_at_cycle_end boolean NOT NULL DEFAULT false,
  granted_access boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX razorpay_subscriptions_user_idx ON public.razorpay_subscriptions (user_id, created_at DESC);
CREATE INDEX razorpay_subscriptions_tier_idx ON public.razorpay_subscriptions (tier);
CREATE UNIQUE INDEX razorpay_subscriptions_one_pending ON public.razorpay_subscriptions (user_id, mode) WHERE status = 'created';
GRANT ALL ON public.razorpay_subscriptions TO service_role;
ALTER TABLE public.razorpay_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.razorpay_webhook_events (
  event_id text PRIMARY KEY,
  event text NOT NULL,
  subscription_id text,
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz
);
GRANT ALL ON public.razorpay_webhook_events TO service_role;
ALTER TABLE public.razorpay_webhook_events ENABLE ROW LEVEL SECURITY;

CREATE UNIQUE INDEX payments_razorpay_payment_id_key ON public.payments (razorpay_payment_id);

-- Stores a subscription's latest state and sets the account's plan in one transaction.
-- Setting state (not adding to it) makes a repeated call harmless.
CREATE OR REPLACE FUNCTION public.apply_razorpay_subscription(
  _id text, _status text, _current_end timestamptz, _grants boolean, _period_end timestamptz
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _row public.razorpay_subscriptions;
BEGIN
  SELECT * INTO _row FROM public.razorpay_subscriptions WHERE id = _id;
  IF NOT FOUND THEN RETURN jsonb_build_object('known', false); END IF;
  PERFORM pg_advisory_xact_lock(hashtext('rzp_sub:' || _row.user_id));
  SELECT * INTO _row FROM public.razorpay_subscriptions WHERE id = _id FOR UPDATE;

  UPDATE public.razorpay_subscriptions
     SET status = _status, current_end = COALESCE(_current_end, current_end),
         granted_access = _grants, updated_at = now()
   WHERE id = _id;

  IF _grants THEN
    INSERT INTO public.subscriptions (user_id, plan_id, status, period_end)
    VALUES (_row.user_id, _row.tier, 'active', _period_end)
    ON CONFLICT (user_id) DO UPDATE
      SET plan_id = EXCLUDED.plan_id, status = 'active', period_end = EXCLUDED.period_end, updated_at = now();
  ELSIF _row.granted_access AND NOT EXISTS (
    SELECT 1 FROM public.razorpay_subscriptions WHERE user_id = _row.user_id AND id <> _id AND granted_access
  ) THEN
    UPDATE public.subscriptions SET status = _status, updated_at = now() WHERE user_id = _row.user_id;
  END IF;

  RETURN jsonb_build_object('known', true, 'user_id', _row.user_id, 'granted', _grants);
END $$;
REVOKE ALL ON FUNCTION public.apply_razorpay_subscription(text, text, timestamptz, boolean, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_razorpay_subscription(text, text, timestamptz, boolean, timestamptz) TO service_role;