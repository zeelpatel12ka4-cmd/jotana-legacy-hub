ALTER TABLE public.donations
  ADD COLUMN IF NOT EXISTS offline_payment_method text CHECK (offline_payment_method IS NULL OR offline_payment_method IN ('cash','cheque','bank_transfer','upi')),
  ADD COLUMN IF NOT EXISTS offline_payment_reference text CHECK (offline_payment_reference IS NULL OR char_length(offline_payment_reference) <= 100);
ALTER TABLE public.donations DROP CONSTRAINT donations_verification_source_check;
ALTER TABLE public.donations ADD CONSTRAINT donations_verification_source_check CHECK (verification_source IS NULL OR verification_source IN ('webhook_signed_captured', 'verify_payment', 'manual_admin', 'offline_admin'));