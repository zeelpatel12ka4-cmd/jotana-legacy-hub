# PayU Test Mode setup (owner)

1. In Lovable, open Project Settings → Secrets. Add `PAYU_TEST_KEY` and `PAYU_TEST_SALT` from PayU Dashboard → Developers → Test key/salt. Never paste them in chat.
2. Success and failure URLs are sent automatically with each payment: `<site>/api/public/payu/return`. No dashboard setting is required for Hosted Checkout.
3. Test it: open `/donate` (or the button on `/support`), fill in the form, and use only PayU's official test card or UPI data. Success now requires both a valid reverse hash/order match and a captured result from `https://test.payu.in/merchant/postservice?form=2` using `verify_payment` and SHA-512 `key|command|txnid|salt`. Unavailable, mismatched, failed or non-captured verification stays pending. No real funds, receipts or tax certificates are generated.
4. Live mode is not enabled. It needs separate code review, live credentials, and owner approval.
5. The callback is an unauthenticated public server route, independently secured by hash/order checks. The editor preview's hosting access wall can still block PayU's return before it reaches the application. No code can remove that wall without a hosting change. For a safe preview demonstration, show purpose selection, TEST checkout and the committee's initiated/test records; do not claim payment-return success. There is no background polling or manual reconciliation action.
6. The committee dashboard lists the latest 500 online attempts/interests and 2,000 collections; filtered totals describe those loaded records, not an unlimited ledger export. Existing historical rows are not rewritten.

## Committee readiness check — 14 November 2026
- 64 automated tests passed, including purpose order/validation, inherited collection purpose, hash/order matching, captured-only TEST verification and accounting segregation. Automatic preview build passed; no separate manual typecheck/build was run because the managed environment performs compilation checks.
- Both public forms and the actual authenticated committee dashboard were checked at 360, 390, 412 and 1280px. All three admin tabs and historical-purpose filtering worked without horizontal page overflow or runtime errors.
- No submissions, collections or payment attempts were created. Five existing initiated TEST online records remain unchanged; interests and collections remain empty. Thus collection entry/verification/reversal with actual records and complete new-purpose persistence through a submitted form were not exercised in this pass.
- The public callback rejects invalid requests locally without sign-in, but the remote preview host returned HTTP 401 before the application. Full PayU checkout/return and real Verify Payment API responses were not exercised; automated verification tests use in-memory fixtures only.
- No schema, policies, secrets, hosting or deployment changes. Existing admin authorization and private-table access rules remain in place.
