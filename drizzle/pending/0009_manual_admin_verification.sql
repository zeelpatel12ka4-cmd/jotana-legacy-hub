-- PENDING: not applied. Apply only after owner approval (via the Lovable migration tool).
-- Additive: audit columns for admin attestation from the PayU dashboard, and allow verification_source = 'manual_admin'.
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS manual_verified_by uuid;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS manual_verified_by_email text;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS manual_verification_note text;
ALTER TABLE public.donations DROP CONSTRAINT IF EXISTS donations_verification_source_check;
ALTER TABLE public.donations ADD CONSTRAINT donations_verification_source_check CHECK (verification_source IS NULL OR verification_source IN ('webhook_signed_captured', 'verify_payment', 'manual_admin'));
COMMENT ON COLUMN public.donations.manual_verification_note IS 'Admin audit note when verification_source = manual_admin (PayU dashboard attestation).';
