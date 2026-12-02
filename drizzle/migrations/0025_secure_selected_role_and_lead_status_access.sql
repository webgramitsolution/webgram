CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT CASE WHEN auth.uid() IS NOT NULL AND _user_id = auth.uid() THEN
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
  ELSE false END;
$function$;

ALTER TABLE public.regional_demo_leads ADD COLUMN delivery_token uuid;

CREATE FUNCTION public.submit_regional_lead(_region text, _name text, _email text, _whatsapp text, _scope text, _delivery_token uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _id uuid;
BEGIN
  IF _delivery_token IS NULL THEN RAISE EXCEPTION 'Delivery authorization required.' USING ERRCODE = '42501'; END IF;
  _id := public.submit_regional_lead(_region, _name, _email, _whatsapp, _scope);
  UPDATE public.regional_demo_leads SET delivery_token = _delivery_token WHERE id = _id;
  RETURN _id;
END;
$function$;
REVOKE ALL ON FUNCTION public.submit_regional_lead(text,text,text,text,text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_regional_lead(text,text,text,text,text,uuid) TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.mark_regional_lead_webhook(uuid,text) FROM PUBLIC, anon, authenticated;
COMMENT ON FUNCTION public.mark_regional_lead_webhook(uuid,text) IS 'DEPRECATED: public callers must use the delivery-token-authorized overload.';

CREATE FUNCTION public.mark_regional_lead_webhook(_id uuid, _status text, _delivery_token uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF _delivery_token IS NULL OR _status IS NULL OR _status NOT IN ('sent','failed','not_configured') THEN
    RAISE EXCEPTION 'Delivery update not authorized.' USING ERRCODE = '42501';
  END IF;
  UPDATE public.regional_demo_leads SET webhook_status = _status, delivery_token = NULL
  WHERE id = _id AND delivery_token = _delivery_token AND webhook_status = 'pending'
    AND created_at > now() - interval '5 minutes';
  IF NOT FOUND THEN RAISE EXCEPTION 'Delivery update not authorized.' USING ERRCODE = '42501'; END IF;
END;
$function$;
REVOKE ALL ON FUNCTION public.mark_regional_lead_webhook(uuid,text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.mark_regional_lead_webhook(uuid,text,uuid) TO anon, authenticated, service_role;