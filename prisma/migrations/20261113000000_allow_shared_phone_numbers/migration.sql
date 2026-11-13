BEGIN;
ALTER TABLE public.users DROP CONSTRAINT uq_users_phone;
DROP INDEX public.uq_admin_application_phone;

ALTER POLICY admin_application_registration_read ON public.admin_applications USING (
  status IN ('pending_verification', 'pending')
  AND email = NULLIF(current_setting('app.registration_email', true), '')
);
ALTER POLICY admin_application_registration_expiry ON public.admin_applications USING (
  status = 'pending_verification' AND otp_expires_at <= now()
  AND email = NULLIF(current_setting('app.registration_email', true), '')
);
ALTER POLICY admin_application_otp_read ON public.admin_applications USING (
  id = NULLIF(current_setting('app.application_id', true), '')::uuid
);
ALTER POLICY admin_application_otp_update ON public.admin_applications USING (
  status = 'pending_verification'
  AND id = NULLIF(current_setting('app.application_id', true), '')::uuid
) WITH CHECK (
  status IN ('pending_verification', 'pending')
  AND user_id IS NULL AND reviewed_by IS NULL AND reviewed_at IS NULL
  AND id = NULLIF(current_setting('app.application_id', true), '')::uuid
);
COMMIT;
