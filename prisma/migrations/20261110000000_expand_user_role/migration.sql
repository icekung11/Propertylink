BEGIN;

SET LOCAL lock_timeout = '5s';
LOCK TABLE public.users, public.user_roles IN ACCESS EXCLUSIVE MODE;

ALTER TABLE public.users
  ADD COLUMN role_id integer,
  ADD COLUMN role_assigned_at timestamptz,
  ADD COLUMN role_assigned_by uuid,
  ADD CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE RESTRICT,
  ADD CONSTRAINT fk_users_role_assigned_by FOREIGN KEY (role_assigned_by) REFERENCES public.users(id) ON DELETE SET NULL,
  ADD CONSTRAINT chk_users_role_assignment CHECK (
    (role_id IS NOT NULL AND role_assigned_at IS NOT NULL)
    OR (role_id IS NULL AND role_assigned_at IS NULL AND role_assigned_by IS NULL)
  );
CREATE INDEX idx_users_role ON public.users (role_id);

ALTER TABLE public.users DISABLE TRIGGER trg_users_updated_at;
UPDATE public.users u
SET role_id = ur.role_id, role_assigned_at = ur.assigned_at, role_assigned_by = ur.assigned_by
FROM public.user_roles ur
WHERE ur.user_id = u.id;
ALTER TABLE public.users ENABLE TRIGGER trg_users_updated_at;

-- Both app versions write through the original guarded table during rollout.
CREATE FUNCTION public.fn_sync_user_role() RETURNS trigger
LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE users SET role_id = NULL, role_assigned_at = NULL, role_assigned_by = NULL
    WHERE id = OLD.user_id AND role_id = OLD.role_id;
    RETURN OLD;
  END IF;
  UPDATE users SET role_id = NEW.role_id, role_assigned_at = NEW.assigned_at,
    role_assigned_by = NEW.assigned_by
  WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_sync_user_role AFTER INSERT OR UPDATE OR DELETE ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.fn_sync_user_role();

CREATE FUNCTION public.fn_guard_role_mirror() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF pg_trigger_depth() = 1 AND (
    (TG_OP = 'INSERT' AND NEW.role_id IS NOT NULL)
    OR (TG_OP = 'UPDATE' AND (NEW.role_id, NEW.role_assigned_at, NEW.role_assigned_by)
      IS DISTINCT FROM (OLD.role_id, OLD.role_assigned_at, OLD.role_assigned_by))
  ) THEN
    RAISE EXCEPTION 'Use assign_user_role while both schemas are active';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_guard_role_mirror BEFORE INSERT OR UPDATE OF role_id, role_assigned_at, role_assigned_by
ON public.users FOR EACH ROW EXECUTE FUNCTION public.fn_guard_role_mirror();

CREATE FUNCTION public.assign_user_role(target_user uuid, target_role integer, assigner uuid DEFAULT NULL)
RETURNS timestamptz LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
DECLARE
  assigned_at timestamptz;
BEGIN
  PERFORM 1 FROM users WHERE id = target_user FOR UPDATE;
  DELETE FROM user_roles WHERE user_id = target_user;
  INSERT INTO user_roles (user_id, role_id, assigned_by)
  VALUES (target_user, target_role, assigner)
  RETURNING user_roles.assigned_at INTO assigned_at;
  RETURN assigned_at;
END;
$$;

COMMIT;
