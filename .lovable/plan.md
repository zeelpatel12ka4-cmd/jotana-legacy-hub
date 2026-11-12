# Phase 4 — End-to-end donation testing (Test Mode only)

## What inspection found (read-only)
- PayU test key: **configured**. PayU test salt: **configured**. No live credentials exist.
- `donations`: 3 rows, all `initiated` / `test`. These will never be updated or deleted.
- `donation_interests`: 0 rows.
- Checkout posts only to PayU's test address (`test.payu.in`), so no real money can move.

## 1. Cash/cheque interest test (reversible)
1. Open `/donate` → Cash/Cheque. Submit through the real form:
   name `TEST Phase4 <timestamp>`, phone `9999900000`, email `test-phase4@example.com`, category General, expected amount `1234`, method Cash, message `TEST – delete after run`.
2. Confirm the thank-you screen.
3. Read back the row by that exact name to capture its id (read-only query).
4. Signed in as the admin account, open `/admin`: check the record shows under Interests and the "received" total stays ₹0 (expected ₹1,234 appears only under expected interests).
5. Change status new → contacted → closed in the dashboard; confirm each via read-back.
6. Delete only that row by its captured id, then confirm the table is back to 0 rows and the 3 donations are untouched.

## 2. PayU test transaction
1. Record the 3 existing txn ids first.
2. On `/donate` → Online, submit `TEST Phase` / `test-phase4@example.com` / `9999900000` / ₹10. This creates one new `initiated` row only.
3. Stop at the PayU test checkout page and hand over to you: pay with PayU's official test card or test UPI (from PayU's "Test Cards" docs). No real charge.
4. After you return to `/donate/result`, verify: the new row became `success` (or `failure`), the 3 old rows are unchanged, the dashboard lists it as a Test success and the live "received" total stays ₹0.
5. The new test donation row is kept as an audit record unless you ask for removal.

## Your involvement
- Admin sign-in for dashboard steps (I'll use the minted admin session if available).
- Entering the PayU test card/OTP on PayU's page.

## Gaps found by inspection
- **Return address on preview:** the preview requires a Lovable login, so PayU's return to the preview may be blocked and the row stays `initiated`. The published site has no such wall but would need publishing, which is not allowed. If the preview return fails, that is the cause, not a hash bug.
- No server-to-server status check with PayU: abandoned or blocked returns stay `initiated` forever (likely why the 3 existing rows are stuck).
- Dashboard online list shows only `success` rows; failed/initiated attempts are not visible to the committee.
- Totals logic is correct: received = live verified successes only; test successes and offline interests are separate.
- Hash/field checks match PayU docs (incl. additional_charges); no critical gap seen.

No code, secrets, data or publishing changes in this step.
