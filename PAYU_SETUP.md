# PayU Test Mode setup (owner)

1. In Lovable, open Project Settings → Secrets. Add `PAYU_TEST_KEY` and `PAYU_TEST_SALT` from PayU Dashboard → Developers → Test key/salt. Never paste them in chat.
2. Success and failure URLs are sent automatically with each payment: `<site>/api/public/payu/return`. No dashboard setting is required for Hosted Checkout.
3. Test it: open `/donate` (or the button on `/support`), fill in the form, and pay with PayU's test card or UPI from docs.payu.in "Test Cards". You return to `/donate/result` with the verified status.
4. Live mode is not enabled. It needs separate code review, live credentials, and owner approval.
