CREATE INDEX IF NOT EXISTS idx_datasets_user_id ON public.datasets (user_id);
CREATE INDEX IF NOT EXISTS idx_datasets_user_created ON public.datasets (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_credit_transactions_user_created ON public.credit_transactions (user_id, created_at DESC);
DELETE FROM public.ai_response_cache WHERE expires_at < now();