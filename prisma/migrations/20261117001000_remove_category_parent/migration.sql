BEGIN;

LOCK TABLE public.categories IN ACCESS EXCLUSIVE MODE;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.categories WHERE parent_id IS NOT NULL) THEN
    RAISE EXCEPTION 'Cannot remove categories.parent_id while parent relationships exist';
  END IF;
END
$$;

ALTER TABLE public.categories DROP COLUMN parent_id;

COMMIT;
