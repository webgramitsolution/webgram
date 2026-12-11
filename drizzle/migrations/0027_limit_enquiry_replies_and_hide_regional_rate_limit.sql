ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS reply_count integer NOT NULL DEFAULT 0;
UPDATE public.enquiries SET reply_count = 1 WHERE replied_at IS NOT NULL AND reply_count = 0;

CREATE OR REPLACE FUNCTION public.submit_regional_lead(_region text, _name text, _email text, _whatsapp text, _scope text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE _id uuid; _recent int;
BEGIN
  IF _region NOT IN ('ae','kw') THEN RAISE EXCEPTION 'Invalid region'; END IF;
  IF length(trim(_name)) NOT BETWEEN 2 AND 100 THEN RAISE EXCEPTION 'Please enter your full name.'; END IF;
  IF _email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' OR length(_email) > 255 THEN RAISE EXCEPTION 'Please enter a valid company email.'; END IF;
  IF _whatsapp !~ '^\+[0-9][0-9 ]{6,18}$' THEN RAISE EXCEPTION 'WhatsApp number must start with a country code, e.g. +971.'; END IF;
  IF length(trim(_scope)) NOT BETWEEN 10 AND 3000 THEN RAISE EXCEPTION 'Please describe your project scope.'; END IF;
  SELECT count(*) INTO _recent FROM public.regional_demo_leads WHERE lower(company_email) = lower(trim(_email)) AND created_at > now() - interval '10 minutes';
  -- Over the limit: drop the request silently and answer exactly like a saved one,
  -- so the response never reveals whether this email has recent requests.
  IF _recent >= 3 THEN RETURN gen_random_uuid(); END IF;
  INSERT INTO public.regional_demo_leads(region, full_name, company_email, whatsapp, project_scope)
  VALUES (_region, trim(_name), lower(trim(_email)), trim(_whatsapp), trim(_scope)) RETURNING id INTO _id;
  RETURN _id;
END $function$;

REVOKE EXECUTE ON FUNCTION public.submit_regional_lead(text, text, text, text, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.mark_regional_lead_webhook(_id uuid, _status text, _delivery_token uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF _delivery_token IS NULL OR _status IS NULL OR _status NOT IN ('sent','failed','not_configured') THEN
    RAISE EXCEPTION 'Delivery update not authorized.' USING ERRCODE = '42501';
  END IF;
  -- A wrong, used or unknown token changes nothing and answers the same as a match,
  -- so this call cannot be used to tell saved requests from dropped ones.
  UPDATE public.regional_demo_leads SET webhook_status = _status, delivery_token = NULL
  WHERE id = _id AND delivery_token = _delivery_token AND webhook_status = 'pending'
    AND created_at > now() - interval '5 minutes';
END;
$function$;