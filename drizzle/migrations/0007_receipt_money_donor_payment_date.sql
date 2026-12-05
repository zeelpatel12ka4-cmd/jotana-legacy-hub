ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS money_donor_name text;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS payment_date date;