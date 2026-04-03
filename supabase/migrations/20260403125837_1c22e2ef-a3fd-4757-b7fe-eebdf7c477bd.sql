
-- Create a security definer function that checks if user_id matches
-- either the Supabase auth.uid() OR the Firebase UID linked via profiles
CREATE OR REPLACE FUNCTION public.is_owner(row_user_id text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    row_user_id = (auth.uid())::text
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = row_user_id
        AND p.email = (SELECT email FROM auth.users WHERE id = auth.uid())
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles p  
      WHERE p.id = row_user_id
        AND p.email IS NOT NULL
        AND p.email = (
          SELECT raw_user_meta_data->>'email' FROM auth.users WHERE id = auth.uid()
        )
    )
$$;

-- Now update all user-facing policies to use is_owner()

-- DATASETS
DROP POLICY IF EXISTS "Users can view own datasets" ON public.datasets;
DROP POLICY IF EXISTS "Users can insert own datasets" ON public.datasets;
DROP POLICY IF EXISTS "Users can update own datasets" ON public.datasets;
DROP POLICY IF EXISTS "Users can delete own datasets" ON public.datasets;

CREATE POLICY "Users can view own datasets" ON public.datasets FOR SELECT TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can insert own datasets" ON public.datasets FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Users can update own datasets" ON public.datasets FOR UPDATE TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can delete own datasets" ON public.datasets FOR DELETE TO authenticated USING (public.is_owner(user_id));

-- CHAT_MESSAGES
DROP POLICY IF EXISTS "Users can view own chat_messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Users can insert own chat_messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Users can delete own chat_messages" ON public.chat_messages;

CREATE POLICY "Users can view own chat_messages" ON public.chat_messages FOR SELECT TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can insert own chat_messages" ON public.chat_messages FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Users can delete own chat_messages" ON public.chat_messages FOR DELETE TO authenticated USING (public.is_owner(user_id));

-- CONVERSATION_SESSIONS
DROP POLICY IF EXISTS "Users can view own conversation_sessions" ON public.conversation_sessions;
DROP POLICY IF EXISTS "Users can insert own conversation_sessions" ON public.conversation_sessions;
DROP POLICY IF EXISTS "Users can update own conversation_sessions" ON public.conversation_sessions;
DROP POLICY IF EXISTS "Users can delete own conversation_sessions" ON public.conversation_sessions;

CREATE POLICY "Users can view own conversation_sessions" ON public.conversation_sessions FOR SELECT TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can insert own conversation_sessions" ON public.conversation_sessions FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Users can update own conversation_sessions" ON public.conversation_sessions FOR UPDATE TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can delete own conversation_sessions" ON public.conversation_sessions FOR DELETE TO authenticated USING (public.is_owner(user_id));

-- DATABASE_CONNECTIONS
DROP POLICY IF EXISTS "Users can view own database_connections" ON public.database_connections;
DROP POLICY IF EXISTS "Users can insert own database_connections" ON public.database_connections;
DROP POLICY IF EXISTS "Users can update own database_connections" ON public.database_connections;
DROP POLICY IF EXISTS "Users can delete own database_connections" ON public.database_connections;

CREATE POLICY "Users can view own database_connections" ON public.database_connections FOR SELECT TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can insert own database_connections" ON public.database_connections FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Users can update own database_connections" ON public.database_connections FOR UPDATE TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can delete own database_connections" ON public.database_connections FOR DELETE TO authenticated USING (public.is_owner(user_id));

-- SAVED_QUERIES
DROP POLICY IF EXISTS "Users can view own saved_queries" ON public.saved_queries;
DROP POLICY IF EXISTS "Users can insert own saved_queries" ON public.saved_queries;
DROP POLICY IF EXISTS "Users can update own saved_queries" ON public.saved_queries;
DROP POLICY IF EXISTS "Users can delete own saved_queries" ON public.saved_queries;

CREATE POLICY "Users can view own saved_queries" ON public.saved_queries FOR SELECT TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can insert own saved_queries" ON public.saved_queries FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Users can update own saved_queries" ON public.saved_queries FOR UPDATE TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can delete own saved_queries" ON public.saved_queries FOR DELETE TO authenticated USING (public.is_owner(user_id));

-- PAYMENTS
DROP POLICY IF EXISTS "Users can view own payments" ON public.payments;
CREATE POLICY "Users can view own payments" ON public.payments FOR SELECT TO authenticated USING (public.is_owner(user_id));

-- USER_SUBSCRIPTIONS
DROP POLICY IF EXISTS "Users can view own subscriptions" ON public.user_subscriptions;
CREATE POLICY "Users can view own subscriptions" ON public.user_subscriptions FOR SELECT TO authenticated USING (public.is_owner(user_id));

-- USER_SESSION_STATE
DROP POLICY IF EXISTS "Users can view own session_state" ON public.user_session_state;
DROP POLICY IF EXISTS "Users can insert own session_state" ON public.user_session_state;
DROP POLICY IF EXISTS "Users can update own session_state" ON public.user_session_state;
DROP POLICY IF EXISTS "Users can delete own session_state" ON public.user_session_state;

CREATE POLICY "Users can view own session_state" ON public.user_session_state FOR SELECT TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can insert own session_state" ON public.user_session_state FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Users can update own session_state" ON public.user_session_state FOR UPDATE TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can delete own session_state" ON public.user_session_state FOR DELETE TO authenticated USING (public.is_owner(user_id));

-- SCHEDULED_JOBS
DROP POLICY IF EXISTS "Users can view own scheduled_jobs" ON public.scheduled_jobs;
DROP POLICY IF EXISTS "Users can insert own scheduled_jobs" ON public.scheduled_jobs;
DROP POLICY IF EXISTS "Users can update own scheduled_jobs" ON public.scheduled_jobs;
DROP POLICY IF EXISTS "Users can delete own scheduled_jobs" ON public.scheduled_jobs;

CREATE POLICY "Users can view own scheduled_jobs" ON public.scheduled_jobs FOR SELECT TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can insert own scheduled_jobs" ON public.scheduled_jobs FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Users can update own scheduled_jobs" ON public.scheduled_jobs FOR UPDATE TO authenticated USING (public.is_owner(user_id));
CREATE POLICY "Users can delete own scheduled_jobs" ON public.scheduled_jobs FOR DELETE TO authenticated USING (public.is_owner(user_id));

-- API_USAGE
DROP POLICY IF EXISTS "Users can view own api_usage" ON public.api_usage;
CREATE POLICY "Users can view own api_usage" ON public.api_usage FOR SELECT TO authenticated USING (public.is_owner(user_id));
