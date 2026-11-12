CREATE TABLE public.offline_collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  interest_id uuid NOT NULL REFERENCES public.donation_interests(id) ON DELETE RESTRICT,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  collected_on date NOT NULL,
  mode text NOT NULL CHECK (mode IN ('cash','cheque')),
  reference text CHECK (reference IS NULL OR char_length(reference) <= 100),
  notes text CHECK (notes IS NULL OR char_length(notes) <= 500),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','reversed')),
  recorded_by uuid NOT NULL,
  recorded_by_email text,
  verified_by uuid,
  verified_at timestamptz,
  reversed_by uuid,
  reversed_at timestamptz,
  reversal_reason text CHECK (reversal_reason IS NULL OR char_length(reversal_reason) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX offline_collections_interest_idx ON public.offline_collections(interest_id);
GRANT ALL ON public.offline_collections TO service_role;
ALTER TABLE public.offline_collections ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.guard_offline_collection()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'Offline collections cannot be deleted; reverse them instead';
  END IF;
  IF NEW.interest_id <> OLD.interest_id OR NEW.amount <> OLD.amount OR NEW.collected_on <> OLD.collected_on
     OR NEW.mode <> OLD.mode OR NEW.reference IS DISTINCT FROM OLD.reference OR NEW.notes IS DISTINCT FROM OLD.notes
     OR NEW.recorded_by <> OLD.recorded_by OR NEW.created_at <> OLD.created_at THEN
    RAISE EXCEPTION 'Collection details are immutable';
  END IF;
  IF NOT ((OLD.status = 'pending' AND NEW.status IN ('verified','reversed'))
       OR (OLD.status = 'verified' AND NEW.status = 'reversed')) THEN
    RAISE EXCEPTION 'Invalid collection status change';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER offline_collections_guard BEFORE UPDATE OR DELETE ON public.offline_collections
FOR EACH ROW EXECUTE FUNCTION public.guard_offline_collection();