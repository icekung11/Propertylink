BEGIN;

SET LOCAL lock_timeout = '5s';
LOCK TABLE public.users, public.user_roles IN ACCESS EXCLUSIVE MODE;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.users u LEFT JOIN public.user_roles ur ON ur.user_id = u.id
    WHERE (u.role_id, u.role_assigned_at, u.role_assigned_by)
      IS DISTINCT FROM (ur.role_id, ur.assigned_at, ur.assigned_by)
  ) THEN
    RAISE EXCEPTION 'Role assignments differ between users and user_roles';
  END IF;
END;
$$;

ALTER POLICY audit_logs_owner_only ON public.audit_logs USING (
  EXISTS (SELECT 1 FROM public.users u JOIN public.roles r ON r.id = u.role_id
    WHERE u.id = NULLIF(current_setting('app.user_id', true), '')::uuid AND r.code = 'owner')
);

ALTER POLICY inquiries_access_policy ON public.inquiries USING (
  seller_id = NULLIF(current_setting('app.user_id', true), '')::uuid
  OR buyer_id = NULLIF(current_setting('app.user_id', true), '')::uuid
  OR EXISTS (SELECT 1 FROM public.users u JOIN public.roles r ON r.id = u.role_id
    WHERE u.id = NULLIF(current_setting('app.user_id', true), '')::uuid AND r.code IN ('admin', 'owner'))
);

ALTER POLICY admin_applications_owner ON public.admin_applications USING (
  EXISTS (SELECT 1 FROM public.users u JOIN public.roles r ON r.id = u.role_id
    WHERE u.id = NULLIF(current_setting('app.user_id', true), '')::uuid AND r.code = 'owner')
);

ALTER POLICY audit_logs_owner_insert ON public.audit_logs WITH CHECK (
  actor_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
  AND EXISTS (SELECT 1 FROM public.users u JOIN public.roles r ON r.id = u.role_id
    WHERE u.id = actor_user_id AND r.code = 'owner')
);

ALTER POLICY user_consents_admin_approval ON public.user_consents WITH CHECK (
  consent_type IN ('terms_of_service', 'pdpa') AND version = '1.0' AND is_accepted
  AND EXISTS (
    SELECT 1 FROM public.admin_applications a
    JOIN public.users reviewer ON reviewer.id = a.reviewed_by
    JOIN public.roles r ON r.id = reviewer.role_id
    WHERE a.user_id = user_consents.user_id AND a.status = 'approved'
      AND a.consent_at = user_consents.accepted_at
      AND a.reviewed_by = NULLIF(current_setting('app.user_id', true), '')::uuid
      AND r.code = 'owner'
  )
);

CREATE OR REPLACE FUNCTION public.fn_notify_owner_admin_application() RETURNS trigger
LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  IF NEW.status = 'pending' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO notifications (user_id, type, title, body, payload)
    SELECT u.id, 'admin_application_pending', 'New Admin application',
      NEW.first_name || ' ' || NEW.last_name || ' · ' || NEW.email,
      jsonb_build_object('application_id', NEW.id)
    FROM users u JOIN roles r ON r.id = u.role_id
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

CREATE OR REPLACE FUNCTION public.assign_user_role(target_user uuid, target_role integer, assigner uuid DEFAULT NULL)
RETURNS timestamptz LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
DECLARE
  assigned_at timestamptz;
BEGIN
  UPDATE users SET role_id = target_role, role_assigned_at = now(), role_assigned_by = assigner
  WHERE id = target_user
  RETURNING role_assigned_at INTO STRICT assigned_at;
  RETURN assigned_at;
END;
$$;

DROP TRIGGER trg_guard_role_mirror ON public.users;
DROP FUNCTION public.fn_guard_role_mirror();

CREATE OR REPLACE FUNCTION public.fn_check_assign_admin() RETURNS trigger
LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
DECLARE
  actor uuid := NULLIF(current_setting('app.user_id', true), '')::uuid;
BEGIN
  IF EXISTS (SELECT 1 FROM roles WHERE id = NEW.role_id AND code = 'admin') THEN
    IF actor IS NULL THEN
      RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE = 'P0004';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM users u JOIN roles r ON r.id = u.role_id
      WHERE u.id = actor AND r.code = 'owner'
    ) THEN
      RAISE EXCEPTION 'OWNER_ASSIGN_ONLY' USING ERRCODE = 'P0005';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_assign_check BEFORE INSERT OR UPDATE OF role_id
ON public.users FOR EACH ROW EXECUTE FUNCTION public.fn_check_assign_admin();

DROP TABLE public.user_roles;
DROP FUNCTION public.fn_sync_user_role();

COMMIT;
