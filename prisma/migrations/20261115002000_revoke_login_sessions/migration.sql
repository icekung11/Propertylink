CREATE TABLE public.revoked_login_sessions (
    user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    fingerprint text NOT NULL,
    expires_at timestamptz NOT NULL,
    PRIMARY KEY (user_id, fingerprint)
);

ALTER TABLE public.revoked_login_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revoked_login_sessions FORCE ROW LEVEL SECURITY;

CREATE POLICY revoked_login_sessions_own ON public.revoked_login_sessions
    FOR ALL TO propertylink_app
    USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
    WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

GRANT SELECT, INSERT, DELETE ON public.revoked_login_sessions TO propertylink_app;
