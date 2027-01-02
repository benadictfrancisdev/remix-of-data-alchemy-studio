CREATE OR REPLACE FUNCTION public.ensure_default_workspace(_uid text, _email text DEFAULT NULL)
RETURNS TABLE(tenant_id uuid, org_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_tenant uuid;
  v_org uuid;
BEGIN
  SELECT id INTO v_tenant FROM public.tenants WHERE owner_user_id = _uid LIMIT 1;
  IF v_tenant IS NULL THEN
    INSERT INTO public.tenants(name, slug, owner_user_id)
    VALUES (COALESCE(_email, 'Workspace'), 'ws-' || substr(md5(_uid), 1, 10), _uid)
    RETURNING id INTO v_tenant;
  END IF;

  SELECT o.id INTO v_org FROM public.organizations o WHERE o.tenant_id = v_tenant ORDER BY o.created_at LIMIT 1;
  IF v_org IS NULL THEN
    INSERT INTO public.organizations(tenant_id, name, slug)
    VALUES (v_tenant, 'Default Organization', 'default')
    RETURNING id INTO v_org;
  END IF;

  INSERT INTO public.org_members(org_id, user_id, role)
  VALUES (v_org, _uid, 'owner')
  ON CONFLICT ON CONSTRAINT org_members_org_id_user_id_key DO NOTHING;

  tenant_id := v_tenant;
  org_id    := v_org;
  RETURN NEXT;
END;
$function$;