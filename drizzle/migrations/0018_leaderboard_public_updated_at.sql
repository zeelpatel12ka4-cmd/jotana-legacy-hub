CREATE OR REPLACE VIEW public.donation_leaderboard_public
WITH (security_barrier = true)
AS
SELECT donor_name, address, total, updated_at
FROM public.leaderboard_donors;

COMMENT ON VIEW public.donation_leaderboard_public IS 'Public recognition fields and record update timestamp only; excludes mobile, IDs and admin audit metadata.';

GRANT SELECT ON public.donation_leaderboard_public TO anon, authenticated, service_role;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.donation_leaderboard_public FROM anon, authenticated;