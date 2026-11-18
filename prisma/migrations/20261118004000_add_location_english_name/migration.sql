BEGIN;

ALTER TABLE public.locations ADD COLUMN name_en text;

-- Populate the English names already known to PropertyLink.
WITH known(thai, english) AS (
  VALUES
    ('กรุงเทพมหานคร', 'Bangkok'), ('กรุงเทพ', 'Bangkok'), ('กรุงเทพฯ', 'Bangkok'),
    ('เชียงใหม่', 'Chiang Mai'), ('ภูเก็ต', 'Phuket'), ('วัฒนา', 'Watthana'),
    ('คลองเตย', 'Khlong Toei'), ('เจริญนคร', 'Charoen Nakhon'),
    ('พระโขนง', 'Phra Khanong'), ('อโศก', 'Asoke'), ('ลาดกระบัง', 'Lat Krabang'),
    ('ห้วยขวาง', 'Huai Khwang'), ('บางนา', 'Bang Na'), ('รังสิต', 'Rangsit'),
    ('ปทุมธานี', 'Pathum Thani'), ('นครนายก', 'Nakhon Nayok'), ('นนทบุรี', 'Nonthaburi'), ('บางกะปิ', 'Bang Kapi'),
    ('คลองสาน', 'Khlong San'), ('คลองต้นไทร', 'Khlong Ton Sai'),
    ('องครักษ์', 'Ongkharak'), ('คลองใหญ่', 'Klongyai'), ('ประเทศไทย', 'Thailand')
)
UPDATE public.locations AS location
SET name_en = known.english
FROM known
WHERE btrim(split_part(location.name, ',', 1)) = known.thai;

UPDATE public.locations
SET name_en = btrim(split_part(name, ',', 1))
WHERE name_en IS NULL
  AND btrim(split_part(name, ',', 1)) ~ '^[A-Za-z][A-Za-z .''-]*$';

UPDATE public.locations SET name_en = 'Nakhon Nayok'
WHERE lower(name_en) = 'nakhonnayok';

COMMIT;
