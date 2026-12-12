ALTER TABLE public.leaderboard_donors
  ADD COLUMN reference text;

COMMENT ON COLUMN public.leaderboard_donors.reference IS 'Admin-only optional person or details who referred/recommended the donor; never expose publicly or use as a payment field.';

COMMENT ON VIEW public.donation_leaderboard_public IS 'Public recognition fields and record update timestamp only; excludes mobile, reference, IDs and admin audit metadata.';