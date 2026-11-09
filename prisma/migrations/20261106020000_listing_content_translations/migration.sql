ALTER TABLE public.listings ADD COLUMN content_translations jsonb;
ALTER TABLE public.listings ADD CONSTRAINT chk_listing_content_translations
  CHECK (content_translations IS NULL OR jsonb_typeof(content_translations) = 'object');
