ALTER TABLE public.support_tickets
  ADD COLUMN receipt_txnid text,
  ADD COLUMN receipt_token_hash text,
  ADD COLUMN receipt_link_created_at timestamptz,
  ADD COLUMN receipt_link_revoked_at timestamptz;
CREATE UNIQUE INDEX support_tickets_receipt_token_hash_unique ON public.support_tickets (receipt_token_hash) WHERE receipt_token_hash IS NOT NULL;