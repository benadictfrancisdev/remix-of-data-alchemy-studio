
-- 1. Fix is_owner: remove email-based fallback (privilege escalation)
CREATE OR REPLACE FUNCTION public.is_owner(row_user_id text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT row_user_id = (auth.uid())::text
$$;

-- 2. Fix agent tables: restrict "Service role" policies to service_role
ALTER POLICY "Service role manages jobs" ON public.agent_jobs TO service_role;
ALTER POLICY "Service role manages run logs" ON public.agent_run_logs TO service_role;
ALTER POLICY "Service role manages reports" ON public.agent_reports TO service_role;

-- 3. Fix INSERT ownership checks on all affected tables
DROP POLICY IF EXISTS "Users can insert own datasets" ON public.datasets;
CREATE POLICY "Users can insert own datasets" ON public.datasets
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can insert own chat_messages" ON public.chat_messages;
CREATE POLICY "Users can insert own chat_messages" ON public.chat_messages
  FOR INSERT TO authenticated
  WITH CHECK (is_owner(user_id));

DROP POLICY IF EXISTS "Users can insert own conversation_sessions" ON public.conversation_sessions;
CREATE POLICY "Users can insert own conversation_sessions" ON public.conversation_sessions
  FOR INSERT TO authenticated
  WITH CHECK (is_owner(user_id));

DROP POLICY IF EXISTS "Users can insert own scheduled_jobs" ON public.scheduled_jobs;
CREATE POLICY "Users can insert own scheduled_jobs" ON public.scheduled_jobs
  FOR INSERT TO authenticated
  WITH CHECK (is_owner(user_id));

DROP POLICY IF EXISTS "Users can insert own session_state" ON public.user_session_state;
CREATE POLICY "Users can insert own session_state" ON public.user_session_state
  FOR INSERT TO authenticated
  WITH CHECK (is_owner(user_id));

DROP POLICY IF EXISTS "Users can insert own database_connections" ON public.database_connections;
CREATE POLICY "Users can insert own database_connections" ON public.database_connections
  FOR INSERT TO authenticated
  WITH CHECK (is_owner(user_id));

DROP POLICY IF EXISTS "Users can insert own saved_queries" ON public.saved_queries;
CREATE POLICY "Users can insert own saved_queries" ON public.saved_queries
  FOR INSERT TO authenticated
  WITH CHECK (is_owner(user_id));

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = (auth.uid())::text);

-- 4. Fix profiles public email exposure: restrict SELECT to authenticated
DROP POLICY IF EXISTS "Anyone can view profiles" ON public.profiles;
CREATE POLICY "Authenticated users can view profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (true);

-- 5. Fix check_rate_limit: add caller validation
CREATE OR REPLACE FUNCTION public.check_rate_limit(p_user_id text, p_endpoint text, p_max_requests integer DEFAULT 100, p_window_minutes integer DEFAULT 60)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_window_start timestamp with time zone;
  v_current_count integer;
BEGIN
  IF p_user_id != (auth.uid())::text THEN
    RAISE EXCEPTION 'Access denied: cannot check rate limit for other users';
  END IF;
  v_window_start := now() - (p_window_minutes || ' minutes')::interval;
  SELECT COALESCE(SUM(request_count), 0) INTO v_current_count
  FROM public.api_usage WHERE user_id = p_user_id AND endpoint = p_endpoint AND window_start >= v_window_start;
  IF v_current_count >= p_max_requests THEN RETURN false; END IF;
  INSERT INTO public.api_usage (user_id, endpoint, window_start) VALUES (p_user_id, p_endpoint, now());
  DELETE FROM public.api_usage WHERE window_start < now() - interval '24 hours';
  RETURN true;
END;
$$;
