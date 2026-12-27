REVOKE EXECUTE ON FUNCTION public.get_shared_dashboard(text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_connector_by_webhook_token(text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.ensure_default_workspace(text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.check_rate_limit(text, text, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_shared_dashboard(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_connector_by_webhook_token(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.ensure_default_workspace(text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(text, text, integer, integer) TO service_role;

DROP POLICY IF EXISTS "Anyone can join waitlist" ON public.waitlist;
CREATE POLICY "Anyone can join waitlist with a valid email" ON public.waitlist
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(email) BETWEEN 6 AND 254
    AND email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
    AND (referral_code IS NULL OR char_length(referral_code) <= 64)
  );