BEGIN;
SET LOCAL lock_timeout = '5s';

-- Keep the district-level postal code previously displayed for these listings.
-- A province-wide value does not identify the postal code of a property.
UPDATE public.listings AS listing
SET postal_code = location.postal_code
FROM public.locations AS location
WHERE listing.location_id = location.id
  AND listing.postal_code IS NULL
  AND location.location_type = 'district'
  AND location.postal_code ~ '^[0-9]{5}$';

ALTER TABLE public.locations DROP COLUMN postal_code;

COMMIT;

