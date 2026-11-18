BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.locations d
    JOIN public.locations s ON s.parent_id = d.id
    JOIN public.locations c ON c.id = 21 AND c.parent_id = 20
    JOIN public.locations t ON t.id = 22 AND t.parent_id = c.id
    WHERE d.id = 15 AND d.parent_id = 1 AND s.id = 16
      AND d.location_type = 'district' AND c.location_type = 'district'
      AND s.location_type = 'subdistrict' AND t.location_type = 'subdistrict'
      AND d.name = 'Ongkharak' AND c.name = d.name
      AND s.name = 'Klongyai' AND t.name = s.name
  ) THEN
    IF EXISTS (SELECT 1 FROM public.listings WHERE location_id = 15
      OR (location_id = 16 AND postal_code IS DISTINCT FROM '26120'))
      OR EXISTS (SELECT 1 FROM public.locations WHERE parent_id IN (15, 16) AND id <> 16)
    THEN
      RAISE EXCEPTION 'Unexpected location references; review before merging';
    END IF;

    UPDATE public.listings SET location_id = 22 WHERE location_id = 16;
    DELETE FROM public.locations WHERE id IN (16, 15);
  END IF;
END $$;

COMMIT;
