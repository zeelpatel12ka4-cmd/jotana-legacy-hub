CREATE TABLE public.alumni_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  village text NOT NULL,
  mobile text NOT NULL UNIQUE,
  study_from integer NOT NULL,
  study_to integer NOT NULL,
  email text,
  current_address text,
  current_city text,
  poster_category text NOT NULL DEFAULT 'alumni',
  consent boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX alumni_registrations_created_at_idx ON public.alumni_registrations (created_at DESC);
ALTER TABLE public.alumni_registrations ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.alumni_registrations TO service_role;