
-- ============================================================
-- COMPREHENSIVE RLS SECURITY HARDENING
-- Fix all 10+ tables with open/missing RLS policies
-- ============================================================

-- 1. DATASETS — Replace open policy with owner-based
DROP POLICY IF EXISTS "Allow all operations on datasets" ON public.datasets;

CREATE POLICY "Users can view own datasets"
  ON public.datasets FOR SELECT
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Users can insert own datasets"
  ON public.datasets FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (auth.uid())::text);

CREATE POLICY "Users can update own datasets"
  ON public.datasets FOR UPDATE
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Users can delete own datasets"
  ON public.datasets FOR DELETE
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Service role full access on datasets"
  ON public.datasets FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 2. ANALYSES — Replace open policy with owner-based (via dataset FK)
DROP POLICY IF EXISTS "Allow all operations on analyses" ON public.analyses;

CREATE POLICY "Users can view own analyses"
  ON public.analyses FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.datasets d
    WHERE d.id = analyses.dataset_id
      AND d.user_id = (auth.uid())::text
  ));

CREATE POLICY "Users can insert own analyses"
  ON public.analyses FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.datasets d
    WHERE d.id = analyses.dataset_id
      AND d.user_id = (auth.uid())::text
  ));

CREATE POLICY "Users can delete own analyses"
  ON public.analyses FOR DELETE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.datasets d
    WHERE d.id = analyses.dataset_id
      AND d.user_id = (auth.uid())::text
  ));

CREATE POLICY "Service role full access on analyses"
  ON public.analyses FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 3. DATA_CHATS — Replace open policy with owner-based (via dataset FK)
DROP POLICY IF EXISTS "Allow all operations on data_chats" ON public.data_chats;

CREATE POLICY "Users can view own data_chats"
  ON public.data_chats FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.datasets d
    WHERE d.id = data_chats.dataset_id
      AND d.user_id = (auth.uid())::text
  ));

CREATE POLICY "Users can insert own data_chats"
  ON public.data_chats FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.datasets d
    WHERE d.id = data_chats.dataset_id
      AND d.user_id = (auth.uid())::text
  ));

CREATE POLICY "Service role full access on data_chats"
  ON public.data_chats FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 4. CHAT_MESSAGES — Add RLS policies
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own chat_messages"
  ON public.chat_messages FOR SELECT
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Users can insert own chat_messages"
  ON public.chat_messages FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (auth.uid())::text);

CREATE POLICY "Users can delete own chat_messages"
  ON public.chat_messages FOR DELETE
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Service role full access on chat_messages"
  ON public.chat_messages FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 5. CONVERSATION_SESSIONS — Add RLS policies
ALTER TABLE public.conversation_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own conversation_sessions"
  ON public.conversation_sessions FOR SELECT
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Users can insert own conversation_sessions"
  ON public.conversation_sessions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (auth.uid())::text);

CREATE POLICY "Users can update own conversation_sessions"
  ON public.conversation_sessions FOR UPDATE
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Users can delete own conversation_sessions"
  ON public.conversation_sessions FOR DELETE
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Service role full access on conversation_sessions"
  ON public.conversation_sessions FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 6. DATABASE_CONNECTIONS — Add RLS policies
ALTER TABLE public.database_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own database_connections"
  ON public.database_connections FOR SELECT
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Users can insert own database_connections"
  ON public.database_connections FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (auth.uid())::text);

CREATE POLICY "Users can update own database_connections"
  ON public.database_connections FOR UPDATE
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Users can delete own database_connections"
  ON public.database_connections FOR DELETE
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Service role full access on database_connections"
  ON public.database_connections FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 7. SAVED_QUERIES — Add RLS policies
ALTER TABLE public.saved_queries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own saved_queries"
  ON public.saved_queries FOR SELECT
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Users can insert own saved_queries"
  ON public.saved_queries FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (auth.uid())::text);

CREATE POLICY "Users can update own saved_queries"
  ON public.saved_queries FOR UPDATE
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Users can delete own saved_queries"
  ON public.saved_queries FOR DELETE
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Service role full access on saved_queries"
  ON public.saved_queries FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 8. PAYMENTS — Add RLS policies
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payments"
  ON public.payments FOR SELECT
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Service role full access on payments"
  ON public.payments FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 9. USER_SUBSCRIPTIONS — Add RLS policies
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscriptions"
  ON public.user_subscriptions FOR SELECT
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Service role full access on user_subscriptions"
  ON public.user_subscriptions FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 10. USER_SESSION_STATE — Add RLS policies
ALTER TABLE public.user_session_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own session_state"
  ON public.user_session_state FOR SELECT
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Users can insert own session_state"
  ON public.user_session_state FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (auth.uid())::text);

CREATE POLICY "Users can update own session_state"
  ON public.user_session_state FOR UPDATE
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Users can delete own session_state"
  ON public.user_session_state FOR DELETE
  TO authenticated
  USING (user_id = (auth.uid())::text);

CREATE POLICY "Service role full access on user_session_state"
  ON public.user_session_state FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 11. PROFILES — Add RLS policies (currently open)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view profiles"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = (auth.uid())::text);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Service role full access on profiles"
  ON public.profiles FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
