BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'propertylink_app') THEN
    CREATE ROLE propertylink_app NOLOGIN NOSUPERUSER NOBYPASSRLS NOINHERIT
      NOCREATEDB NOCREATEROLE NOREPLICATION;
  ELSIF EXISTS (
    SELECT 1 FROM pg_roles WHERE rolname = 'propertylink_app'
      AND (rolsuper OR rolbypassrls OR rolinherit OR rolcreatedb OR rolcreaterole OR rolreplication)
  ) OR EXISTS (
    SELECT 1 FROM pg_auth_members
    WHERE member = 'propertylink_app'::regrole
  ) THEN
    RAISE EXCEPTION 'propertylink_app has elevated privileges';
  END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO propertylink_app;
GRANT SELECT ON public.users, public.roles, public.user_roles, public.permissions,
  public.role_permissions, public.categories, public.locations, public.listings,
  public.listing_images, public.favorites, public.inquiries, public.inquiry_messages,
  public.notifications, public.otp_verifications, public.user_consents,
  public.user_settings, public.admin_applications, public.audit_logs,
  public.contact_history, public.phone_reveals, public.listing_status_history,
  public.moderation_actions TO propertylink_app;
GRANT INSERT ON public.users, public.user_roles, public.permissions,
  public.role_permissions, public.listings, public.listing_images, public.favorites,
  public.inquiries, public.inquiry_messages, public.notifications, public.otp_verifications,
  public.user_consents, public.user_settings, public.admin_applications,
  public.audit_logs, public.contact_history, public.phone_reveals,
  public.listing_status_history, public.moderation_actions TO propertylink_app;
GRANT UPDATE ON public.users, public.permissions, public.role_permissions, public.listings,
  public.listing_images, public.inquiries, public.notifications, public.otp_verifications,
  public.user_settings, public.admin_applications TO propertylink_app;
GRANT DELETE ON public.user_roles, public.role_permissions, public.listings,
  public.listing_images, public.favorites, public.admin_applications TO propertylink_app;
GRANT USAGE ON SEQUENCE public.audit_logs_id_seq, public.permissions_id_seq,
  public.listing_status_history_id_seq TO propertylink_app;

-- Unauthenticated registration is scoped to the contact submitted in this transaction.
CREATE POLICY admin_application_registration_read ON public.admin_applications
  FOR SELECT TO propertylink_app USING (
    status IN ('pending_verification', 'pending')
    AND (email = NULLIF(current_setting('app.registration_email', true), '')
      OR phone = NULLIF(current_setting('app.registration_phone', true), ''))
  );
CREATE POLICY admin_application_registration_insert ON public.admin_applications
  FOR INSERT TO propertylink_app WITH CHECK (
    status = 'pending_verification' AND attempts = 0 AND phone_verified_at IS NULL
    AND user_id IS NULL AND reviewed_by IS NULL AND reviewed_at IS NULL
    AND email = NULLIF(current_setting('app.registration_email', true), '')
    AND phone = NULLIF(current_setting('app.registration_phone', true), '')
  );
CREATE POLICY admin_application_registration_expiry ON public.admin_applications
  FOR DELETE TO propertylink_app USING (
    status = 'pending_verification' AND otp_expires_at <= now()
    AND (email = NULLIF(current_setting('app.registration_email', true), '')
      OR phone = NULLIF(current_setting('app.registration_phone', true), ''))
  );

-- OTP lookup is restricted to the submitted ID, or to the phone if no ID was supplied.
CREATE POLICY admin_application_otp_read ON public.admin_applications
  FOR SELECT TO propertylink_app USING (
    id = NULLIF(current_setting('app.application_id', true), '')::uuid
    OR (NULLIF(current_setting('app.application_id', true), '') IS NULL
      AND phone = NULLIF(current_setting('app.application_phone', true), '')
      AND status IN ('pending_verification', 'pending'))
  );
CREATE POLICY admin_application_otp_update ON public.admin_applications
  FOR UPDATE TO propertylink_app USING (
    status = 'pending_verification'
    AND (id = NULLIF(current_setting('app.application_id', true), '')::uuid
      OR (NULLIF(current_setting('app.application_id', true), '') IS NULL
        AND phone = NULLIF(current_setting('app.application_phone', true), '')))
  ) WITH CHECK (
    status IN ('pending_verification', 'pending')
    AND user_id IS NULL AND reviewed_by IS NULL AND reviewed_at IS NULL
    AND (id = NULLIF(current_setting('app.application_id', true), '')::uuid
      OR (NULLIF(current_setting('app.application_id', true), '') IS NULL
        AND phone = NULLIF(current_setting('app.application_phone', true), '')))
  );

CREATE POLICY audit_logs_owner_insert ON public.audit_logs
  FOR INSERT TO propertylink_app WITH CHECK (
    actor_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    AND EXISTS (
      SELECT 1 FROM public.user_roles ur JOIN public.roles r ON r.id = ur.role_id
      WHERE ur.user_id = actor_user_id AND r.code = 'owner'
    )
  );

-- An Owner may record only the consent already captured by their approved application.
CREATE POLICY user_consents_admin_approval ON public.user_consents
  FOR INSERT TO propertylink_app WITH CHECK (
    consent_type IN ('terms_of_service', 'pdpa') AND version = '1.0' AND is_accepted
    AND EXISTS (
      SELECT 1 FROM public.admin_applications a
      JOIN public.user_roles ur ON ur.user_id = a.reviewed_by
      JOIN public.roles r ON r.id = ur.role_id
      WHERE a.user_id = user_consents.user_id AND a.status = 'approved'
        AND a.consent_at = user_consents.accepted_at
        AND a.reviewed_by = NULLIF(current_setting('app.user_id', true), '')::uuid
        AND r.code = 'owner'
    )
  );

COMMIT;
