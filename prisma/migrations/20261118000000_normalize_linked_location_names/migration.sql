-- Trim only legacy names whose complete existing hierarchy matches the stored display label.
-- Keep IDs and ambiguous legacy names intact.
BEGIN;

-- Link orphaned combined district names when the province suffix is an exact,
-- unique match. Leave single-component legacy rows for manual review.
WITH matched_parents AS (
  SELECT district.id, min(province.id) AS parent_id
  FROM public.locations AS district
  JOIN public.locations AS province
    ON province.location_type = 'province'
   AND province.name = btrim(split_part(district.name, ',', 2))
  WHERE district.location_type = 'district'
    AND district.parent_id IS NULL
    AND district.name = concat_ws(', ', btrim(split_part(district.name, ',', 1)), province.name)
    AND btrim(split_part(district.name, ',', 1)) <> ''
  GROUP BY district.id
  HAVING count(*) = 1
)
UPDATE public.locations AS district
SET parent_id = matched_parents.parent_id
FROM matched_parents
WHERE district.id = matched_parents.id AND district.parent_id IS NULL;

UPDATE public.locations AS leaf
SET name = btrim(split_part(leaf.name, ',', 1))
FROM public.locations AS district
JOIN public.locations AS province ON province.id = district.parent_id
WHERE leaf.parent_id = district.id
  AND leaf.location_type = 'subdistrict'
  AND district.location_type = 'district'
  AND province.location_type = 'province'
  AND btrim(split_part(leaf.name, ',', 1)) <> ''
  AND leaf.name = concat_ws(', ', btrim(split_part(leaf.name, ',', 1)),
                           btrim(split_part(district.name, ',', 1)), province.name);

UPDATE public.locations AS leaf
SET name = btrim(split_part(leaf.name, ',', 1))
FROM public.locations AS province
WHERE leaf.parent_id = province.id
  AND leaf.location_type IN ('district', 'subdistrict')
  AND province.location_type = 'province'
  AND btrim(split_part(leaf.name, ',', 1)) <> ''
  AND leaf.name = concat_ws(', ', btrim(split_part(leaf.name, ',', 1)), province.name);

COMMIT;
