BEGIN;

-- Restore combined names while the hierarchy-aware API can read either format.
UPDATE public.locations AS leaf
SET name = concat_ws(', ', leaf.name, district.name,
  CASE WHEN strpos(district.name, ',') = 0 THEN province.name END)
FROM public.locations AS district
JOIN public.locations AS province ON province.id = district.parent_id
WHERE leaf.parent_id = district.id
  AND leaf.location_type = 'subdistrict'
  AND district.location_type = 'district'
  AND province.location_type = 'province'
  AND strpos(leaf.name, ',') = 0;

UPDATE public.locations AS leaf
SET name = concat_ws(', ', leaf.name, province.name)
FROM public.locations AS province
WHERE leaf.parent_id = province.id
  AND leaf.location_type = 'subdistrict'
  AND province.location_type = 'province'

  AND strpos(leaf.name, ',') = 0;

COMMIT;



