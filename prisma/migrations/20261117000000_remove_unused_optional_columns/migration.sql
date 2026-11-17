BEGIN;

LOCK TABLE public.users, public.listing_images IN ACCESS EXCLUSIVE MODE;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.users WHERE email_verified_at IS NOT NULL)
     OR EXISTS (SELECT 1 FROM public.listing_images WHERE phash_code IS NOT NULL) THEN
    RAISE EXCEPTION 'Cannot remove optional columns while they contain data';
  END IF;
END
$$;

ALTER TABLE public.users DROP COLUMN email_verified_at;
ALTER TABLE public.listing_images DROP COLUMN phash_code;

COMMIT;
