CREATE OR REPLACE FUNCTION public.delete_user_data(_uid text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _t record;
  _n bigint;
  _total bigint := 0;
  _email text;
  _tables jsonb := '{}'::jsonb;
BEGIN
  IF _uid IS NULL OR length(trim(_uid)) = 0 THEN RAISE EXCEPTION 'user id required'; END IF;
  SELECT email INTO _email FROM public.profiles WHERE id = _uid;

  -- Rows that point at the account's records without cascading come first.
  DELETE FROM public.payments WHERE user_id = _uid;
  DELETE FROM public.share_view_log WHERE share_id IN (SELECT id FROM public.shared_dashboards WHERE user_id = _uid);
  -- Workspaces the account owns; their organizations, events and sources cascade.
  DELETE FROM public.tenants WHERE owner_user_id = _uid;

  -- Every table that stores rows under the account, including ones added later.
  FOR _t IN
    SELECT c.table_name FROM information_schema.columns c
    JOIN information_schema.tables t ON t.table_schema = c.table_schema AND t.table_name = c.table_name
    WHERE c.table_schema = 'public' AND c.column_name = 'user_id' AND t.table_type = 'BASE TABLE'
    ORDER BY c.table_name
  LOOP
    EXECUTE format('DELETE FROM public.%I WHERE user_id::text = $1', _t.table_name) USING _uid;
    GET DIAGNOSTICS _n = ROW_COUNT;
    IF _n > 0 THEN _tables := _tables || jsonb_build_object(_t.table_name, _n); _total := _total + _n; END IF;
  END LOOP;

  IF _email IS NOT NULL THEN DELETE FROM public.waitlist WHERE lower(email) = lower(_email); END IF;
  DELETE FROM public.profiles WHERE id = _uid;

  RETURN jsonb_build_object('deleted', true, 'rows', _total, 'tables', _tables);
END $$;
REVOKE ALL ON FUNCTION public.delete_user_data(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_user_data(text) TO service_role;