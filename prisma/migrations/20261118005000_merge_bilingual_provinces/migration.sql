BEGIN;
SET LOCAL lock_timeout = '5s';

-- Match exact audited pairs so unrelated rows in another environment stay intact.
CREATE TEMP TABLE location_merge ON COMMIT DROP AS
SELECT duplicate.id AS duplicate_id, canonical.id AS canonical_id
FROM (VALUES
  (17, 'กรุงเทพ', 1, 'Bangkok'),
  (23, 'นครนายก', 20, 'Nakhonnayok')
) AS pair(duplicate_id, duplicate_name, canonical_id, canonical_name)
JOIN public.locations AS duplicate ON duplicate.id = pair.duplicate_id
  AND duplicate.name = pair.duplicate_name AND duplicate.location_type = 'province'
  AND duplicate.parent_id IS NULL
JOIN public.locations AS canonical ON canonical.id = pair.canonical_id
  AND canonical.name = pair.canonical_name AND canonical.location_type = 'province'
  AND canonical.parent_id IS NULL;

UPDATE public.listings AS listing
SET location_id = merge.canonical_id
FROM location_merge AS merge
WHERE listing.location_id = merge.duplicate_id;

UPDATE public.locations AS child
SET parent_id = merge.canonical_id
FROM location_merge AS merge
WHERE child.parent_id = merge.duplicate_id;

DELETE FROM public.locations AS duplicate
USING location_merge AS merge
WHERE duplicate.id = merge.duplicate_id;

COMMIT;
