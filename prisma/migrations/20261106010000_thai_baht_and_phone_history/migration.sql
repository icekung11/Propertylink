ALTER TABLE user_settings ALTER COLUMN language SET DEFAULT 'th';
UPDATE user_settings SET currency='THB', updated_at=CURRENT_TIMESTAMP WHERE currency <> 'THB';
ALTER TABLE user_settings DROP CONSTRAINT user_settings_currency_check;
ALTER TABLE user_settings ADD CONSTRAINT user_settings_currency_check CHECK (currency = 'THB');

CREATE FUNCTION public.fn_log_phone_reveal_contact() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO public.contact_history (user_id, listing_id, contact_type, contact_at)
  VALUES (NEW.buyer_id, NEW.listing_id, 'phone_reveal', NEW.revealed_at);
  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_phone_reveals_log_contact AFTER INSERT ON public.phone_reveals
FOR EACH ROW EXECUTE FUNCTION public.fn_log_phone_reveal_contact();
