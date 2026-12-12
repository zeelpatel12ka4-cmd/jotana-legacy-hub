-- UNAPPLIED migration source: intentionally not recorded in the migration journal.
-- Requires separate approval before any schema application.
CREATE TABLE public.alumni_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 80),
  village text NOT NULL CHECK (char_length(village) BETWEEN 2 AND 60),
  mobile text NOT NULL CHECK (mobile ~ '^[6-9][0-9]{9}$'),
  mobile_normalized text GENERATED ALWAYS AS (regexp_replace(mobile, '[^0-9]', '', 'g')) STORED,
  study_from integer NOT NULL CHECK (study_from BETWEEN 1952 AND 2026),
  study_to integer NOT NULL CHECK (study_to BETWEEN 1952 AND 2026 AND study_to >= study_from),
  email text CHECK (char_length(email) <= 255),
  current_address text CHECK (char_length(current_address) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT alumni_registrations_mobile_normalized_key UNIQUE (mobile_normalized)
);
REVOKE ALL ON public.alumni_registrations FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.alumni_registrations TO service_role;
ALTER TABLE public.alumni_registrations ENABLE ROW LEVEL SECURITY;
-- No public or authenticated policies: reads/writes require server-side authorization.
