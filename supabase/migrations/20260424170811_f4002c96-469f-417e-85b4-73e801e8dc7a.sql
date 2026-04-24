-- Feature history: persist AI run outputs per user across modules
CREATE TABLE public.feature_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  feature text NOT NULL,
  dataset_name text,
  input_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  output jsonb NOT NULL,
  pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_feature_history_user_feature ON public.feature_history(user_id, feature, created_at DESC);
CREATE INDEX idx_feature_history_user_dataset ON public.feature_history(user_id, dataset_name, created_at DESC);

ALTER TABLE public.feature_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own feature_history"
  ON public.feature_history FOR SELECT
  TO authenticated
  USING (public.is_owner(user_id));

CREATE POLICY "Users can insert own feature_history"
  ON public.feature_history FOR INSERT
  TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

CREATE POLICY "Users can update own feature_history"
  ON public.feature_history FOR UPDATE
  TO authenticated
  USING (public.is_owner(user_id));

CREATE POLICY "Users can delete own feature_history"
  ON public.feature_history FOR DELETE
  TO authenticated
  USING (public.is_owner(user_id));

CREATE POLICY "Service role full access on feature_history"
  ON public.feature_history FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE TRIGGER update_feature_history_updated_at
  BEFORE UPDATE ON public.feature_history
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();