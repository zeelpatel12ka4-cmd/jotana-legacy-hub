ALTER TABLE public.donations
  ADD COLUMN receipt_number text UNIQUE,
  ADD COLUMN receipt_issued_at timestamptz,
  ADD COLUMN receipt_delivery_status text NOT NULL DEFAULT 'not_issued';
CREATE SEQUENCE public.donation_receipt_live_seq;
CREATE SEQUENCE public.donation_receipt_test_seq;
REVOKE ALL ON SEQUENCE public.donation_receipt_live_seq, public.donation_receipt_test_seq FROM PUBLIC, anon, authenticated;

-- Idempotent: issues a number only for verified successes without one; returns the (existing or new) number.
CREATE OR REPLACE FUNCTION public.issue_donation_receipt(_txnid text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.donations%ROWTYPE; num text;
BEGIN
  SELECT * INTO r FROM public.donations WHERE txnid = _txnid FOR UPDATE;
  IF NOT FOUND OR r.status <> 'success' OR r.verified_at IS NULL OR r.mode NOT IN ('live','test') THEN RETURN NULL; END IF;
  IF r.receipt_number IS NOT NULL THEN RETURN r.receipt_number; END IF;
  IF r.mode = 'live' THEN num := 'SJKM-R-' || lpad(nextval('public.donation_receipt_live_seq')::text, 6, '0');
  ELSE num := 'TEST-R-' || lpad(nextval('public.donation_receipt_test_seq')::text, 6, '0'); END IF;
  UPDATE public.donations SET receipt_number = num, receipt_issued_at = now(), receipt_delivery_status = 'pending', updated_at = now() WHERE txnid = _txnid;
  RETURN num;
END $$;
REVOKE EXECUTE ON FUNCTION public.issue_donation_receipt(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.issue_donation_receipt(text) TO service_role;