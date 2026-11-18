UPDATE public.locations
SET name_en = NULL
WHERE name_en IS NOT NULL
  AND lower(btrim(name_en)) = lower(btrim(name));
