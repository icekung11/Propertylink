ALTER TABLE public.listings
  ADD COLUMN district varchar(200),
  ADD COLUMN subdistrict varchar(200),
  ADD COLUMN postal_code varchar(5),
  ADD CONSTRAINT chk_listings_postal_code CHECK (postal_code ~ '^[0-9]{5}$');
