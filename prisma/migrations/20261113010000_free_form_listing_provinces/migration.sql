BEGIN;

-- Listing create/edit may add a province entered by its seller.
GRANT INSERT ON public.locations TO propertylink_app;
GRANT USAGE ON SEQUENCE public.locations_id_seq TO propertylink_app;

COMMIT;
