CREATE SEQUENCE public.support_ticket_seq;
REVOKE ALL ON SEQUENCE public.support_ticket_seq FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SEQUENCE public.support_ticket_seq TO service_role;
CREATE TABLE public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number text NOT NULL UNIQUE DEFAULT ('SJKM-TKT-' || lpad(nextval('public.support_ticket_seq')::text, 6, '0')),
  donor_name text NOT NULL CHECK (char_length(donor_name) BETWEEN 2 AND 80),
  donor_phone text NOT NULL CHECK (donor_phone ~ '^[6-9][0-9]{9}$'),
  donor_email text CHECK (donor_email IS NULL OR char_length(donor_email) <= 120),
  problem_type text NOT NULL CHECK (problem_type IN ('receipt_not_received','deducted_not_updated','payment_pending','failed_but_deducted','other')),
  reference text CHECK (reference IS NULL OR char_length(reference) <= 100),
  description text CHECK (description IS NULL OR char_length(description) <= 1000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','under_review','awaiting_information','resolved','rejected')),
  admin_notes text CHECK (admin_notes IS NULL OR char_length(admin_notes) <= 2000),
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.support_tickets TO service_role;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
-- No policies: tickets contain donor contact details and are reachable only by server code.

ALTER TABLE public.donations
  ADD COLUMN manual_created_by uuid,
  ADD COLUMN manual_created_by_email text,
  ADD COLUMN manual_created_at timestamptz;
ALTER TABLE public.donations DROP CONSTRAINT donations_verification_source_check;
ALTER TABLE public.donations ADD CONSTRAINT donations_verification_source_check CHECK (verification_source IS NULL OR verification_source IN ('webhook_signed_captured', 'verify_payment', 'manual_admin'));
CREATE UNIQUE INDEX donations_payu_mihpayid_unique ON public.donations (payu_mihpayid) WHERE payu_mihpayid IS NOT NULL;