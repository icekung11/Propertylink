-- Use the existing inbox; notify only after the applicant has verified their phone.
ALTER TABLE public.notifications DROP CONSTRAINT chk_notifications_type;
ALTER TABLE public.notifications ADD CONSTRAINT chk_notifications_type CHECK (type IN (
  'listing_approved', 'listing_rejected', 'listing_revision_required',
  'new_inquiry', 'inquiry_reply', 'account_verified', 'listing_hidden',
  'admin_application_pending'
));

CREATE UNIQUE INDEX uq_notifications_admin_application
  ON public.notifications (user_id, (payload->>'application_id'))
  WHERE type = 'admin_application_pending';

CREATE FUNCTION public.fn_notify_owner_admin_application() RETURNS trigger
LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  IF NEW.status = 'pending' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO notifications (user_id, type, title, body, payload)
    SELECT u.id, 'admin_application_pending', 'New Admin application',
      NEW.first_name || ' ' || NEW.last_name || ' · ' || NEW.email,
      jsonb_build_object('application_id', NEW.id)
    FROM users u
    JOIN user_roles ur ON ur.user_id = u.id
    JOIN roles r ON r.id = ur.role_id
    WHERE r.code = 'owner' AND u.status = 'active' AND u.deleted_at IS NULL
    ON CONFLICT DO NOTHING;
  ELSIF OLD.status = 'pending' AND NEW.status IN ('approved', 'rejected') THEN
    UPDATE notifications SET is_read = true, read_at = COALESCE(read_at, now())
    WHERE type = 'admin_application_pending' AND payload->>'application_id' = NEW.id::text
      AND NOT is_read;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_notify_owner_admin_application
AFTER UPDATE OF status ON public.admin_applications
FOR EACH ROW EXECUTE FUNCTION public.fn_notify_owner_admin_application();

-- Existing verified requests awaiting review must also be discoverable in the bell.
INSERT INTO public.notifications (user_id, type, title, body, payload, created_at)
SELECT u.id, 'admin_application_pending', 'New Admin application',
  a.first_name || ' ' || a.last_name || ' · ' || a.email,
  jsonb_build_object('application_id', a.id), COALESCE(a.phone_verified_at, a.created_at)
FROM public.admin_applications a
CROSS JOIN public.users u
JOIN public.user_roles ur ON ur.user_id = u.id
JOIN public.roles r ON r.id = ur.role_id
WHERE a.status = 'pending' AND a.phone_verified_at IS NOT NULL
  AND r.code = 'owner' AND u.status = 'active' AND u.deleted_at IS NULL
ON CONFLICT DO NOTHING;
