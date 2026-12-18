ALTER TABLE public.leaderboard_donors
  ADD COLUMN donation_received_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN received_through text,
  ADD COLUMN received_on date,
  ADD CONSTRAINT leaderboard_donors_received_status_check
    CHECK (donation_received_status IN ('pending', 'received')),
  ADD CONSTRAINT leaderboard_donors_received_through_check
    CHECK (received_through IS NULL OR received_through IN ('online', 'offline', 'cheque')),
  ADD CONSTRAINT leaderboard_donors_receipt_tracking_check
    CHECK (
      (donation_received_status = 'pending' AND received_through IS NULL AND received_on IS NULL)
      OR
      (donation_received_status = 'received' AND received_through IS NOT NULL AND received_on IS NOT NULL)
    );

COMMENT ON COLUMN public.leaderboard_donors.donation_received_status IS 'Admin-only internal receipt tracking: pending or received. Existing rows default to pending; never expose publicly.';
COMMENT ON COLUMN public.leaderboard_donors.received_through IS 'Admin-only receipt method: online, offline, or cheque; required only when received; never expose publicly.';
COMMENT ON COLUMN public.leaderboard_donors.received_on IS 'Admin-only date-only receipt date; required only when received; never expose publicly.';