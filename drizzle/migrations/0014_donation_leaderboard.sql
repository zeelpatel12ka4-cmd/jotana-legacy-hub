CREATE TABLE public.leaderboard_donors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name text NOT NULL CHECK (char_length(btrim(donor_name)) BETWEEN 2 AND 120),
  address text NOT NULL CHECK (char_length(btrim(address)) BETWEEN 2 AND 240),
  mobile text NOT NULL CHECK (mobile ~ '^91[6-9][0-9]{9}$') UNIQUE,
  total numeric(14,2) NOT NULL CHECK (total > 0),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.leaderboard_donors IS 'Independent admin-maintained donor recognition list; never sourced from payment or donation records.';
COMMENT ON COLUMN public.leaderboard_donors.mobile IS 'Admin-only normalized Indian mobile; never expose publicly.';

GRANT ALL ON public.leaderboard_donors TO service_role;
ALTER TABLE public.leaderboard_donors ENABLE ROW LEVEL SECURITY;

CREATE INDEX leaderboard_donors_ranking_idx ON public.leaderboard_donors (total DESC, donor_name ASC, address ASC);

CREATE VIEW public.donation_leaderboard_public
WITH (security_barrier = true)
AS
SELECT donor_name, address, total
FROM public.leaderboard_donors;

COMMENT ON VIEW public.donation_leaderboard_public IS 'Public recognition fields only; excludes mobile, IDs and admin audit metadata.';
GRANT SELECT ON public.donation_leaderboard_public TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.add_leaderboard_donation(_donor_id uuid, _amount numeric)
RETURNS TABLE (
  id uuid,
  donor_name text,
  address text,
  mobile text,
  total numeric,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF _amount IS NULL OR _amount <= 0 OR _amount > 999999999999.99 OR scale(_amount) > 2 THEN
    RAISE EXCEPTION 'Invalid leaderboard donation amount';
  END IF;

  RETURN QUERY
  UPDATE public.leaderboard_donors AS donor
  SET total = donor.total + _amount,
      updated_at = now()
  WHERE donor.id = _donor_id
    AND donor.total + _amount <= 999999999999.99
  RETURNING donor.id, donor.donor_name, donor.address, donor.mobile, donor.total, donor.created_at, donor.updated_at;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Donor not found or cumulative total exceeds the limit';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.add_leaderboard_donation(uuid, numeric) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.add_leaderboard_donation(uuid, numeric) TO service_role;