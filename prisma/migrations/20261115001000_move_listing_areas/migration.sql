BEGIN;
LOCK TABLE public.locations, public.listings IN SHARE ROW EXCLUSIVE MODE;

DO $$
DECLARE
  item record;
  province_key bigint;
  area_key bigint;
  child_key bigint;
  province_name text;
  area_name text;
  district_name text;
  subdistrict_name text;
  parts text[];
BEGIN
  FOR item IN
    SELECT l.id, l.district, l.subdistrict, loc.id AS base_id, loc.name, loc.location_type
    FROM public.listings l
    JOIN public.locations loc ON loc.id = l.location_id
    WHERE nullif(btrim(l.district), '') IS NOT NULL
       OR nullif(btrim(l.subdistrict), '') IS NOT NULL
  LOOP
    parts := string_to_array(item.name, ',');
    province_name := btrim(parts[cardinality(parts)]);
    IF item.location_type = 'province' THEN
      province_name := item.name;
      province_key := item.base_id;
    ELSE
      SELECT id INTO province_key FROM public.locations
      WHERE location_type = 'province' AND lower(name) = lower(province_name)
      ORDER BY id LIMIT 1;
      IF province_key IS NULL THEN
        INSERT INTO public.locations (name, location_type) VALUES (province_name, 'province')
        RETURNING id INTO province_key;
      END IF;
    END IF;

    district_name := coalesce(nullif(btrim(item.district), ''),
      CASE WHEN item.location_type = 'district' THEN btrim(parts[1])
           WHEN item.location_type = 'subdistrict' AND cardinality(parts) >= 3 THEN btrim(parts[2]) END);
    subdistrict_name := coalesce(nullif(btrim(item.subdistrict), ''),
      CASE WHEN item.location_type = 'subdistrict' THEN btrim(parts[1]) END);
    area_key := province_key;

    IF district_name IS NOT NULL THEN
      area_name := concat_ws(', ', district_name, province_name);
      SELECT id INTO child_key FROM public.locations
      WHERE parent_id = area_key AND location_type = 'district' AND lower(name) = lower(area_name)
      ORDER BY id LIMIT 1;
      IF child_key IS NULL THEN
        INSERT INTO public.locations (parent_id, location_type, name) VALUES (area_key, 'district', area_name)
        RETURNING id INTO child_key;
      END IF;
      area_key := child_key;
    END IF;

    IF subdistrict_name IS NOT NULL THEN
      area_name := concat_ws(', ', subdistrict_name, district_name, province_name);
      SELECT id INTO child_key FROM public.locations
      WHERE parent_id = area_key AND location_type = 'subdistrict' AND lower(name) = lower(area_name)
      ORDER BY id LIMIT 1;
      IF child_key IS NULL THEN
        INSERT INTO public.locations (parent_id, location_type, name) VALUES (area_key, 'subdistrict', area_name)
        RETURNING id INTO child_key;
      END IF;
      area_key := child_key;
    END IF;

    UPDATE public.listings SET location_id = area_key WHERE id = item.id;
  END LOOP;
END $$;

ALTER TABLE public.listings DROP COLUMN district, DROP COLUMN subdistrict;
COMMIT;
