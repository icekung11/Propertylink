BEGIN;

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
  AND leaf.location_type = 'subdistrict'
  AND province.location_type = 'province'
  AND btrim(split_part(leaf.name, ',', 1)) <> ''
  AND leaf.name = concat_ws(', ', btrim(split_part(leaf.name, ',', 1)), province.name);

COMMIT;
