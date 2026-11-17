BEGIN;

LOCK TABLE public.inquiries, public.inquiry_messages IN ACCESS EXCLUSIVE MODE;

-- Use the thread UUID for its opening message and preserve historical metadata.
INSERT INTO public.inquiry_messages (id, inquiry_id, sender_id, message, is_read, created_at)
SELECT id, id, buyer_id, message,
       read_at IS NOT NULL OR status IN ('READ', 'REPLIED'), created_at
FROM public.inquiries;

ALTER TABLE public.inquiries ALTER COLUMN subject TYPE text;
UPDATE public.inquiries SET subject = message WHERE subject IS NULL;

DROP TRIGGER trg_inquiries_notify_seller ON public.inquiries;

CREATE OR REPLACE FUNCTION public.fn_notify_seller_on_inquiry() RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, body, payload)
  SELECT seller_id, 'new_inquiry', 'New inquiry received', LEFT(NEW.message, 200),
         jsonb_build_object('inquiry_id', id, 'listing_id', listing_id)
  FROM public.inquiries
  WHERE id = NEW.inquiry_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_inquiries_notify_seller
AFTER INSERT ON public.inquiry_messages
FOR EACH ROW WHEN (NEW.id = NEW.inquiry_id)
EXECUTE FUNCTION public.fn_notify_seller_on_inquiry();

ALTER TABLE public.inquiries DROP COLUMN message;

GRANT UPDATE (is_read) ON public.inquiry_messages TO propertylink_app;

COMMIT;
