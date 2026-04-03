
-- Enable RLS on remaining tables flagged by linter

-- API_USAGE
ALTER TABLE public.api_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages api_usage"
  ON public.api_usage FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
CREATE POLICY "Users can view own api_usage"
  ON public.api_usage FOR SELECT
  TO authenticated
  USING (user_id = (auth.uid())::text);

-- WEBHOOK_DATA
ALTER TABLE public.webhook_data ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages webhook_data"
  ON public.webhook_data FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- JOB_HISTORY
ALTER TABLE public.job_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages job_history"
  ON public.job_history FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
CREATE POLICY "Users can view own job_history"
  ON public.job_history FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.scheduled_jobs sj
    WHERE sj.id = job_history.job_id
      AND sj.user_id = (auth.uid())::text
  ));

-- SCHEDULED_JOBS
ALTER TABLE public.scheduled_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own scheduled_jobs"
  ON public.scheduled_jobs FOR SELECT
  TO authenticated
  USING (user_id = (auth.uid())::text);
CREATE POLICY "Users can insert own scheduled_jobs"
  ON public.scheduled_jobs FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (auth.uid())::text);
CREATE POLICY "Users can update own scheduled_jobs"
  ON public.scheduled_jobs FOR UPDATE
  TO authenticated
  USING (user_id = (auth.uid())::text);
CREATE POLICY "Users can delete own scheduled_jobs"
  ON public.scheduled_jobs FOR DELETE
  TO authenticated
  USING (user_id = (auth.uid())::text);
CREATE POLICY "Service role manages scheduled_jobs"
  ON public.scheduled_jobs FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
