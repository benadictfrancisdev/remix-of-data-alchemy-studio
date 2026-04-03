
-- Re-enable RLS on the 3 remaining tables
-- These had RLS enabled originally but it may have been dropped

ALTER TABLE public.datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_chats ENABLE ROW LEVEL SECURITY;
