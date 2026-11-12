CREATE TABLE public.donation_interests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name text NOT NULL CHECK (char_length(donor_name) BETWEEN 2 AND 80),
  donor_phone text NOT NULL CHECK (donor_phone ~ '^[6-9][0-9]{9}$'),
  donor_email text CHECK (donor_email IS NULL OR char_length(donor_email) <= 120),
  category text NOT NULL CHECK (char_length(category) BETWEEN 1 AND 120),
  expected_amount numeric NOT NULL CHECK (expected_amount >= 1 AND expected_amount <= 10000000),
  preferred_method text NOT NULL CHECK (preferred_method IN ('cash','cheque')),
  city text CHECK (city IS NULL OR char_length(city) <= 80),
  message text CHECK (message IS NULL OR char_length(message) <= 500),
  follow_up_status text NOT NULL DEFAULT 'new' CHECK (follow_up_status IN ('new','contacted','closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.donation_interests IS 'Offline cash/cheque expressions of interest only. Never money received; never counted as donations.';
GRANT ALL ON public.donation_interests TO service_role;
ALTER TABLE public.donation_interests ENABLE ROW LEVEL SECURITY;
CREATE INDEX donation_interests_created_idx ON public.donation_interests (created_at DESC);