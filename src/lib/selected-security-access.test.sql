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

  IF has_function_privilege('anon', 'public.submit_regional_lead(text,text,text,text,text)', 'EXECUTE')
    OR has_function_privilege('authenticated', 'public.submit_regional_lead(text,text,text,text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Token-less regional request action is still callable by visitors.';
  END IF;
END;
$test$;

-- Regional requests: the per-email limit must not be observable, and wrong tokens must change nothing.
-- This block writes test rows, so it needs a session allowed to call the request action (the sandbox read role is not).
DO $test$
DECLARE
  _mail text := 'limit-probe-' || gen_random_uuid() || '@example.invalid';
  _tokens uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  _ids uuid[] := '{}';
  _id uuid; _i int; _n int; _status text;
BEGIN
  FOR _i IN 1..5 LOOP
    _id := public.submit_regional_lead('ae', 'Limit probe', _mail, '+971500000002', 'Probe for the hidden request limit.', _tokens[_i]);
    IF _id IS NULL THEN RAISE EXCEPTION 'Request % did not answer like a saved one.', _i; END IF;
    _ids := _ids || _id;
  END LOOP;
  -- Wrong token on a saved request, and the caller's own token on a dropped one: both answer silently.
  PERFORM public.mark_regional_lead_webhook(_ids[1], 'failed', gen_random_uuid());
  PERFORM public.mark_regional_lead_webhook(_ids[5], 'sent', _tokens[5]);
  PERFORM public.mark_regional_lead_webhook(_ids[2], 'sent', _tokens[2]);
  PERFORM public.mark_regional_lead_webhook(_ids[2], 'failed', _tokens[2]);
  SELECT count(*) INTO _n FROM public.regional_demo_leads WHERE company_email = _mail;
  IF _n <> 3 THEN RAISE EXCEPTION 'Expected 3 saved requests for one email, found %.', _n; END IF;
  IF EXISTS (SELECT 1 FROM public.regional_demo_leads WHERE id IN (_ids[4], _ids[5])) THEN RAISE EXCEPTION 'A request over the limit was saved.'; END IF;
  SELECT webhook_status INTO _status FROM public.regional_demo_leads WHERE id = _ids[1];
  IF _status <> 'pending' THEN RAISE EXCEPTION 'Wrong token changed a request to %.', _status; END IF;
  SELECT webhook_status INTO _status FROM public.regional_demo_leads WHERE id = _ids[2];
  IF _status <> 'sent' THEN RAISE EXCEPTION 'One-use token did not hold: %.', _status; END IF;
END;
$test$;
ROLLBACK;
