-- Evidence (pg_stat_user_indexes): both indexes report idx_scan = 0 and are
-- redundant prefixes/duplicates of an existing index, so every read they could
-- serve is already served today.

-- idx_datasets_user_id(user_id) is a strict prefix of idx_datasets_user_created(user_id, created_at)
DROP INDEX IF EXISTS public.idx_datasets_user_id;

-- idx_user_session_state_user_key duplicates the unique constraint index
-- user_session_state_user_id_state_key_key(user_id, state_key)
DROP INDEX IF EXISTS public.idx_user_session_state_user_key;