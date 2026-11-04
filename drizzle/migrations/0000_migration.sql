CREATE TABLE public.donations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  txnid text NOT NULL UNIQUE,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  category text NOT NULL,
  donor_name text NOT NULL,
  donor_email text NOT NULL,
  donor_phone text NOT NULL,
  status text NOT NULL DEFAULT 'initiated' CHECK (status IN ('initiated','success','failure','pending')),
  mode text NOT NULL DEFAULT 'test',
  payu_mihpayid text,
  payu_status text,
  payu_payment_mode text,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.donations TO service_role;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
-- No policies: donor records are reachable only by server code.