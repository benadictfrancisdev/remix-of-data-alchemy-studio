CREATE TABLE public.waitlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  referral_code text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

-- Allow public inserts (no auth needed for email capture)
CREATE POLICY "Anyone can join waitlist" ON public.waitlist
  FOR INSERT TO public
  WITH CHECK (true);

-- Only service role can read
CREATE POLICY "Service role reads waitlist" ON public.waitlist
  FOR SELECT TO service_role
  USING (true);