CREATE TABLE IF NOT EXISTS public.post_view_dedup (
  post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  viewer_hash text NOT NULL,
  view_day date NOT NULL DEFAULT CURRENT_DATE,
  PRIMARY KEY (post_id, viewer_hash, view_day)
);
CREATE INDEX IF NOT EXISTS post_view_dedup_day_idx ON public.post_view_dedup (view_day);
REVOKE ALL ON public.post_view_dedup FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.post_view_dedup TO service_role;
ALTER TABLE public.post_view_dedup ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.increment_post_view(_slug text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _post_id uuid;
  _headers json;
  _viewer text;
  _inserted integer;
BEGIN
  IF _slug IS NULL OR length(_slug) = 0 OR length(_slug) > 300 THEN
    RETURN;
  END IF;

  SELECT id INTO _post_id FROM public.blog_posts
  WHERE slug = _slug AND status = 'published' AND published_at IS NOT NULL AND published_at <= now();
  IF _post_id IS NULL THEN
    RETURN;
  END IF;

  IF auth.uid() IS NOT NULL THEN
    _viewer := 'u:' || auth.uid()::text;
  ELSE
    BEGIN
      _headers := nullif(current_setting('request.headers', true), '')::json;
    EXCEPTION WHEN others THEN
      _headers := NULL;
    END;
    _viewer := nullif(trim(coalesce(
      _headers->>'cf-connecting-ip',
      split_part(_headers->>'x-forwarded-for', ',', 1),
      _headers->>'x-real-ip',
      ''
    )), '');
    IF _viewer IS NULL THEN
      RETURN; -- cannot identify the visitor, so do not count
    END IF;
    _viewer := 'ip:' || _viewer;
  END IF;

  INSERT INTO public.post_view_dedup (post_id, viewer_hash, view_day)
  VALUES (_post_id, encode(sha256(convert_to(_viewer || ':' || _post_id::text, 'UTF8')), 'hex'), CURRENT_DATE)
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS _inserted = ROW_COUNT;

  IF _inserted > 0 THEN
    UPDATE public.blog_posts SET view_count = view_count + 1 WHERE id = _post_id;
  END IF;

  IF random() < 0.02 THEN
    DELETE FROM public.post_view_dedup WHERE view_day < CURRENT_DATE - 2;
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.increment_post_view(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_post_view(text) TO anon, authenticated, service_role;