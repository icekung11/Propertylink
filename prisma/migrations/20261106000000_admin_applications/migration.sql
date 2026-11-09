CREATE TABLE admin_applications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 email varchar(254) NOT NULL, phone varchar(20) NOT NULL,
 first_name varchar(100) NOT NULL, last_name varchar(100) NOT NULL,
 password_hash varchar(255), otp_hash varchar(64) NOT NULL,
 otp_expires_at timestamptz NOT NULL, attempts integer NOT NULL DEFAULT 0,
 status varchar(30) NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_verification','pending','approved','rejected')),
 phone_verified_at timestamptz, consent_at timestamptz NOT NULL DEFAULT now(),
 created_at timestamptz NOT NULL DEFAULT now(), reviewed_at timestamptz,
 reviewed_by uuid REFERENCES users(id), rejection_reason varchar(1000), user_id uuid REFERENCES users(id)
);
CREATE UNIQUE INDEX uq_admin_application_email ON admin_applications(email) WHERE status IN ('pending_verification','pending');
CREATE UNIQUE INDEX uq_admin_application_phone ON admin_applications(phone) WHERE status IN ('pending_verification','pending');
ALTER TABLE admin_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_applications_owner ON admin_applications FOR ALL
 USING (EXISTS (SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id WHERE ur.user_id=NULLIF(current_setting('app.user_id',true),'')::uuid AND r.code='owner'));

CREATE OR REPLACE FUNCTION public.fn_check_assign_admin() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_current_user_id UUID;
    v_target_role_code VARCHAR(50);
    v_is_owner BOOLEAN;
BEGIN
    v_current_user_id := NULLIF(current_setting('app.user_id', TRUE), '')::UUID;
    SELECT code INTO v_target_role_code FROM roles WHERE id = NEW.role_id;
    IF v_target_role_code = 'admin' THEN
        IF v_current_user_id IS NULL THEN
            RAISE EXCEPTION 'AUTH_REQUIRED'
                USING HINT = 'Must be logged in to assign role', ERRCODE = 'P0004';
        END IF;
        SELECT EXISTS (
            SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id
            WHERE ur.user_id = v_current_user_id AND r.code = 'owner'
        ) INTO v_is_owner;
        IF NOT v_is_owner THEN
            RAISE EXCEPTION 'OWNER_ASSIGN_ONLY'
                USING HINT = 'Only Owner can assign admin role to an existing account', ERRCODE = 'P0005';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;
