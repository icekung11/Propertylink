BEGIN;

LOCK TABLE public.inquiries, public.inquiry_messages IN ACCESS EXCLUSIVE MODE;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.inquiries i
    JOIN public.inquiry_messages m ON m.id = i.id
    WHERE m.inquiry_id IS DISTINCT FROM i.id
       OR m.sender_id IS DISTINCT FROM i.buyer_id
       OR m.created_at IS DISTINCT FROM i.created_at
       OR i.subject IS DISTINCT FROM m.message
  ) THEN
    RAISE EXCEPTION 'An opening message does not match its inquiry subject or metadata';
  END IF;
END
$$;

UPDATE public.inquiries i
SET read_at = COALESCE(i.read_at, m.created_at)
FROM public.inquiry_messages m
WHERE m.id = i.id AND m.is_read AND i.read_at IS NULL;

DELETE FROM public.inquiry_messages m
USING public.inquiries i
WHERE m.id = i.id;

DROP TRIGGER trg_inquiries_notify_seller ON public.inquiry_messages;

CREATE OR REPLACE FUNCTION public.fn_notify_seller_on_inquiry() RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, body, payload)
  VALUES (NEW.seller_id, 'new_inquiry', 'New inquiry received', LEFT(NEW.subject, 200),
          jsonb_build_object('inquiry_id', NEW.id, 'listing_id', NEW.listing_id));
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_inquiries_notify_seller
AFTER INSERT ON public.inquiries
FOR EACH ROW EXECUTE FUNCTION public.fn_notify_seller_on_inquiry();

COMMIT;
