-- 1) Deduplicate existing rows: keep latest per (user_id, feature, COALESCE(dataset_name,''))
WITH ranked AS (
  SELECT id,
         ROW_NUMBER() OVER (
           PARTITION BY user_id, feature, COALESCE(dataset_name, '')
           ORDER BY pinned DESC, created_at DESC
         ) AS rn
  FROM public.feature_history
)
DELETE FROM public.feature_history fh
USING ranked r
WHERE fh.id = r.id AND r.rn > 1;

-- 2) Unique index to enforce latest-only going forward
CREATE UNIQUE INDEX IF NOT EXISTS feature_history_latest_unique
ON public.feature_history (user_id, feature, COALESCE(dataset_name, ''));