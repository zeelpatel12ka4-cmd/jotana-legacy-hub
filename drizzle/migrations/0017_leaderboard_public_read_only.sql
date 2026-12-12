REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.donation_leaderboard_public FROM anon, authenticated;
GRANT SELECT ON public.donation_leaderboard_public TO anon, authenticated;