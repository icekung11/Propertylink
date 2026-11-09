BEGIN;
ALTER TABLE public.audit_logs ADD COLUMN details jsonb;
ALTER TABLE public.listings ADD COLUMN view_count integer NOT NULL DEFAULT 0;
ALTER TABLE public.listings ADD CONSTRAINT chk_listing_view_count CHECK (view_count >= 0);

-- Recording a view must not make the listing appear edited.
CREATE FUNCTION public.fn_listing_content_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF (to_jsonb(NEW) - 'view_count' - 'updated_at') IS DISTINCT FROM
     (to_jsonb(OLD) - 'view_count' - 'updated_at') THEN
    NEW.updated_at := CURRENT_TIMESTAMP;
  ELSE
    NEW.updated_at := OLD.updated_at;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER trg_listings_updated_at ON public.listings;
CREATE TRIGGER trg_listings_updated_at BEFORE UPDATE ON public.listings
FOR EACH ROW EXECUTE FUNCTION public.fn_listing_content_updated_at();
COMMIT;
