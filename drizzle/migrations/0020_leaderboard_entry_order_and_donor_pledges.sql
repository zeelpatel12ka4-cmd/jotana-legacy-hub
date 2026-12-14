CREATE OR REPLACE VIEW public.donation_leaderboard_public
WITH (security_barrier = true)
AS SELECT donor_name, address, total, updated_at, created_at FROM public.leaderboard_donors;
GRANT SELECT ON public.donation_leaderboard_public TO anon, authenticated, service_role;

CREATE TABLE public.donor_pledges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name text NOT NULL CHECK (char_length(btrim(donor_name)) BETWEEN 2 AND 120),
  mobile text NOT NULL CHECK (mobile ~ '^91[6-9][0-9]{9}$'),
  email text CHECK (email IS NULL OR char_length(email) <= 255),
  address text NOT NULL CHECK (char_length(btrim(address)) BETWEEN 2 AND 240),
  pledged_amount numeric(14,2) CHECK (pledged_amount IS NULL OR pledged_amount > 0),
  message text CHECK (message IS NULL OR char_length(message) <= 1000),
  publish_consent boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','closed')),
  admin_publish_approved boolean NOT NULL DEFAULT false,
  admin_note text CHECK (admin_note IS NULL OR char_length(admin_note) <= 1000),
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (NOT admin_publish_approved OR publish_consent)
);
COMMENT ON TABLE public.donor_pledges IS 'Private donor pledge/announcement submissions; never payments, never counted in leaderboard totals; server-only.';
CREATE UNIQUE INDEX donor_pledges_one_open_per_mobile ON public.donor_pledges (mobile) WHERE status = 'new';
CREATE INDEX donor_pledges_created_idx ON public.donor_pledges (created_at DESC);
GRANT ALL ON public.donor_pledges TO service_role;
ALTER TABLE public.donor_pledges ENABLE ROW LEVEL SECURITY;