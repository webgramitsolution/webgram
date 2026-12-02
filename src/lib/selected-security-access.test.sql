-- Run against the app database with psql -v ON_ERROR_STOP=1 -f this file.
-- All fixtures and session changes are rolled back.
BEGIN;
DO $test$
DECLARE
  _admin uuid;
BEGIN
  SELECT user_id INTO _admin FROM public.user_roles WHERE role = 'admin' LIMIT 1;
  IF _admin IS NULL THEN RAISE EXCEPTION 'Existing administrator required for this regression test.'; END IF;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF public.has_role(_admin, 'admin') THEN RAISE EXCEPTION 'Anonymous caller learned administrator status.'; END IF;
  PERFORM set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
  IF public.has_role(_admin, 'admin') THEN RAISE EXCEPTION 'Another account learned administrator status.'; END IF;
  PERFORM set_config('request.jwt.claim.sub', _admin::text, true);
  IF NOT public.has_role(_admin, 'admin') THEN RAISE EXCEPTION 'Own administrator check stopped working.'; END IF;
  IF public.has_role(_admin, 'editor') <> EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_admin AND role='editor') THEN
    RAISE EXCEPTION 'Own editor check returned wrong result.';
  END IF;
  PERFORM set_config('request.jwt.claim.sub', '', true);

  IF has_function_privilege('anon', 'public.mark_regional_lead_webhook(uuid,text)', 'EXECUTE')
    OR has_function_privilege('authenticated', 'public.mark_regional_lead_webhook(uuid,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Legacy unrestricted status update is still callable.';
  END IF;
END;
$test$;
ROLLBACK;
