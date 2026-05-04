-- 1) Lock agent tables: restrict service_role-only policies away from public
DROP POLICY IF EXISTS "Service role manages jobs" ON public.agent_jobs;
CREATE POLICY "Service role manages jobs" ON public.agent_jobs
  AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages run logs" ON public.agent_run_logs;
CREATE POLICY "Service role manages run logs" ON public.agent_run_logs
  AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages reports" ON public.agent_reports;
CREATE POLICY "Service role manages reports" ON public.agent_reports
  AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Restrict agent_jobs INSERT/UPDATE/DELETE policies to authenticated only with ownership
DROP POLICY IF EXISTS "Users can create own jobs" ON public.agent_jobs;
CREATE POLICY "Users can create own jobs" ON public.agent_jobs
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can update own jobs" ON public.agent_jobs;
CREATE POLICY "Users can update own jobs" ON public.agent_jobs
  FOR UPDATE TO authenticated
  USING ((auth.uid())::text = user_id)
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can delete own jobs" ON public.agent_jobs;
CREATE POLICY "Users can delete own jobs" ON public.agent_jobs
  FOR DELETE TO authenticated
  USING ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can view own jobs" ON public.agent_jobs;
CREATE POLICY "Users can view own jobs" ON public.agent_jobs
  FOR SELECT TO authenticated
  USING ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can view own run logs" ON public.agent_run_logs;
CREATE POLICY "Users can view own run logs" ON public.agent_run_logs
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.agent_jobs j WHERE j.id = agent_run_logs.job_id AND j.user_id = (auth.uid())::text));

DROP POLICY IF EXISTS "Users can view own reports" ON public.agent_reports;
CREATE POLICY "Users can view own reports" ON public.agent_reports
  FOR SELECT TO authenticated
  USING ((auth.uid())::text = user_id);

-- 2) Tighten INSERT ownership on the affected tables
DROP POLICY IF EXISTS "Users can insert own datasets" ON public.datasets;
CREATE POLICY "Users can insert own datasets" ON public.datasets
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can insert own saved_queries" ON public.saved_queries;
CREATE POLICY "Users can insert own saved_queries" ON public.saved_queries
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can insert own chat_messages" ON public.chat_messages;
CREATE POLICY "Users can insert own chat_messages" ON public.chat_messages
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can insert own conversation_sessions" ON public.conversation_sessions;
CREATE POLICY "Users can insert own conversation_sessions" ON public.conversation_sessions
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can insert own scheduled_jobs" ON public.scheduled_jobs;
CREATE POLICY "Users can insert own scheduled_jobs" ON public.scheduled_jobs
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can insert own session_state" ON public.user_session_state;
CREATE POLICY "Users can insert own session_state" ON public.user_session_state
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can insert own database_connections" ON public.database_connections;
CREATE POLICY "Users can insert own database_connections" ON public.database_connections
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users create their connectors" ON public.live_connectors;
CREATE POLICY "Users create their connectors" ON public.live_connectors
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users insert their runs" ON public.live_connector_runs;
CREATE POLICY "Users insert their runs" ON public.live_connector_runs
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can create their own actions" ON public.automation_actions;
CREATE POLICY "Users can create their own actions" ON public.automation_actions
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can create their own context" ON public.business_context_memory;
CREATE POLICY "Users can create their own context" ON public.business_context_memory
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can create their own decisions" ON public.decision_log;
CREATE POLICY "Users can create their own decisions" ON public.decision_log
  FOR INSERT TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

-- 3) Profiles: own-row read + authenticated insert with ownership
DROP POLICY IF EXISTS "Authenticated users can view profiles" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (auth.uid())::text);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = (auth.uid())::text);

-- 4) Webhook data: allow owners to read their own rows
DROP POLICY IF EXISTS "Users can view own webhook_data" ON public.webhook_data;
CREATE POLICY "Users can view own webhook_data" ON public.webhook_data
  FOR SELECT TO authenticated
  USING ((auth.uid())::text = user_id);

-- 5) Remove agent_reports from realtime publication (no per-user channel scoping today)
ALTER PUBLICATION supabase_realtime DROP TABLE public.agent_reports;

-- 6) Drop the older uuid-typed check_rate_limit which lacks caller identity validation
DROP FUNCTION IF EXISTS public.check_rate_limit(uuid, text, integer, integer);