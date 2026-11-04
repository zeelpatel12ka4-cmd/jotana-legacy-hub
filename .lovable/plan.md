# PayU Hosted-Checkout Readiness Audit (read-only, no changes made)

## Findings (verified in code)
- **Framework/runtime:** TanStack Start v1 (React 19, Vite 7), SSR. Server code runs on Cloudflare Workers (workerd), not Node. Routes are `/`, `/connect`, `/support` only.
- **Database:** none. There is no Lovable Cloud, no `supabase/` folder, no `src/integrations/`, and no `.env` file. No secrets are configured in code.
- **Payments/receipts:** none. `PAYMENT_LINK` in `src/lib/support-config.ts` is a placeholder and no route uses it. There are no server functions, no `src/routes/api/` routes, and no donation, payment or receipt records.
- **Support page today:** enquiry only. Project buttons and the custom-amount form open WhatsApp on 90813 88831 with a prefilled message. The amount is checked in the browser (`src/lib/support-enquiry.ts`, zod). No money is taken.
- **Server patterns available:** `createServerFn` for in-app calls. Server routes under `src/routes/api/public/*` for outside callers such as PayU's return and webhook.
- **CSRF:** `src/start.ts` already applies CSRF middleware to server functions only. Server routes are not covered, which is correct for PayU's cross-site POSTs. The handler itself must check PayU's response hash.

## Needed for PayU hosted checkout
1. **Turn on Lovable Cloud** for the database. Store `PAYU_KEY` and `PAYU_SALT` (test and live) as secrets. Never put them in browser code.
2. **Tables**
   - `donations`: id, txnid (unique), amount_paise, project/category, donor name/email/phone, PAN (optional, for 80G), status (initiated/success/failure/pending), payu_mihpayid, mode, raw_response jsonb, timestamps.
   - `donation_events`: an append-only log of every callback and webhook, to check for duplicates.
   - `receipts`: receipt_no (sequential), donation_id, issued_at, and 80G details if the trust confirms eligibility.
   - Turn on RLS. The public cannot read anything. Only the server writes, using the admin client.
3. **Server pieces**
   - `createServerFn` named `initiateDonation`: checks the amount and donor details, sets the amount on the server, creates the `txnid`, computes the SHA-512 request hash with Web Crypto (Worker-safe), saves the row as `initiated`, and returns the form fields. The browser then auto-posts them to PayU.
   - `api/public/payu/return` (surl/furl): checks the reverse hash, updates the status if needed, then redirects to a thank-you or failed page. It never trusts what the browser sends without checking.
   - `api/public/payu/webhook`: the reliable source of payment status. It checks the hash, skips duplicates by txnid, and records the event.
   - Optional reconciliation: calls PayU's verify_payment API for rows left `pending`.
4. **Frontend:** a donor-details form on `/support`, plus `/donate/success` and `/donate/failed` pages. WhatsApp enquiry stays as a fallback.

## Test vs production
- Use PayU test credentials (`test.payu.in`) on the preview. Keep live keys and the `secure.payu.in` endpoint only on the published site, chosen by a server-side `PAYU_MODE` secret.
- Run test transactions for success, failure, cancel, and a webhook replay before switching to live.
- Register the webhook and return URLs in PayU on `https://sjkmjotana.org`. The site has a primary-domain redirect, so use the final domain to avoid broken POST redirects.
- Get trustee approval on wording, receipts and 80G before going live. Publish only after the owner approves.

## Uncertainties
- PayU merchant account status, the exact hash field order for this account's product, and the webhook format all need confirming against current PayU docs and the merchant dashboard.
- 80G/12A eligibility, receipt numbering format, and refund policy are trustee decisions. They are not in the code.
- Whether Worker-to-PayU outbound calls work for verify_payment has not been tested.
