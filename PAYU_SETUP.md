# PayU Setup (SJKM donations)

> **WARNING: Do not publish with Live enabled and do not set `PAYU_MODE=live` until the owner gives explicit written approval and the pending steps below are verified.**

## Mode selection (server-only)
- Default is **TEST**: `PAYU_MODE` unset, empty or `test` -> `https://test.payu.in/_payment`.
- **Live** only when `PAYU_MODE=live` AND the request is HTTPS on an allowlisted host: `sjkmjotana.org`, `www.sjkmjotana.org`, `amrutparv.sjkmjotana.org`. Any other value or host -> checkout blocked.
- Each donation row stores its mode; the return handler uses the row's mode (never the current setting) to pick credentials and the verify endpoint.

## Secret names (values never in code, logs or chat)
- TEST: `PAYU_TEST_KEY`, `PAYU_TEST_SALT`
- Live: `PAYU_LIVE_KEY`, `PAYU_LIVE_SALT`
- Switch: `PAYU_MODE` (currently unset = TEST)

## Key vs salt
- Merchant **key** is sent only in the standard browser-to-PayU Hosted Checkout form (PayU requirement).
- **Salt** never leaves the server. Request hash, reverse-hash check and verify_payment hash are all computed server-side.

## Callback
- `surl`/`furl`: `https://<host>/api/public/payu/return` (POST).
- Accepted only after reverse-hash match, stored-order match (key, txnid, amount, productinfo, name, email, purpose) and a server-to-server `verify_payment` showing `success` + `captured`. Otherwise the row stays `pending`. Browser return alone never proves receipt.
- Received totals count only verified Live successes; TEST rows are segregated.

## Pending manual steps (not yet verified)
1. Confirm in PayU Dashboard that transaction charges are merchant-borne.
2. Confirm production callback URL is publicly reachable (preview host returns 401 and cannot be used).
3. Owner approval, then set `PAYU_MODE=live`, publish, and run one small real-payment check on `https://sjkmjotana.org/donate`.
4. Rotate any credentials ever shared in chat.

## Receipts
- Issued automatically on the verified return or payment webhook; both use the existing idempotent receipt function and never downgrade a successful donation.
- Live: `SJKM-R-000001…`; TEST: `TEST-R-…`, labelled TEST and never emailed. No 80G/tax claim.
- Email delivery is disabled until an email sender domain is set up; status shows "not_configured" and admins download/share the PDF from /admin.

## Payment webhook (requires deployment and PayU registration)
- POST `https://sjkmjotana.org/api/public/payu/webhook/b0bf15bc-de25-4877-a831-d18484516e26` (preferred; `/api/public/payu/webhook` remains an identical alias); register for PayU Successful/Failed payment events after deployment. This change does not deploy or register the endpoint.
- Accepts bounded `application/x-www-form-urlencoded` payment notifications, validates SHA-512 reverse hash (including additional charges) and the stored order, then independently calls `verify_payment` using the transaction's stored TEST/LIVE mode. Split/refund/dispute payloads are not supported.
- Only matching `success` + `captured` verification establishes receipt eligibility. Signed failures/unknowns stay pending unless independently captured; existing successes cannot be downgraded. Duplicate verified notifications reuse the existing receipt number and retry missing issuance.
- Malformed/unsigned requests receive 4xx; verification/receipt outages receive 503 for retry. Responses and logs contain no donor data or secrets.

## Signed captured webhook path
- A webhook with a valid reverse hash, matching stored order/key/amount/purpose, `status=success`, `unmappedstatus=captured`, and a `CF-Connecting-IP` on the stored mode's PayU list is recorded as success (`verification_source=webhook_signed_captured`) and acknowledged 200 after the database write and receipt succeed, without calling verify_payment.
- Anything else (other source address, not captured, PayU ID conflict) still requires verify_payment; the browser return always does.
- Historical pending donations are never updated automatically; use admin "Recheck with PayU" (shows the PayU HTTP code if refused).
