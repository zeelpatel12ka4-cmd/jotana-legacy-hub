# Donation Portal Update — Plan (no changes made yet)

## What already exists (checked)
- Pages: `/` home, `/connect` Smart QR, `/support` Future Development, `/donate` (online form, Test Mode), `/donate/result` (verified status).
- PayU Test Mode: secure server start, hashes, private transaction IDs, verified return at `/api/public/payu/return`. No webhook, no live mode, no receipts, no 80G.
- Database: one table, `donations` (online only). Row security is on with zero policies, so only server code can read or write it. No admin sign-in, no roles, no offline interest table.
- `/support` already has a "Donate online" button to `/donate`, plus the WhatsApp custom-amount enquiry.
- Categories come from existing approved content: "general education support" + the seven project titles.

## Missing
- Two-route `/donate` landing (Online vs Cash/Cheque).
- Cash/Cheque interest form, its storage and thank-you message.
- Admin view separating offline interests from verified online donations.
- Admin sign-in and role check.

## Donor journey
```text
/donate
 ├─ Donate Online (Test Mode badge) -> existing form -> PayU test -> /donate/result
 └─ Cash / Cheque interest -> form -> saved -> thank-you ("committee will contact you")
WhatsApp 90813 88831 = small secondary "need help?" link
```
Wording rules: the offline thank-you must say "interest recorded, not a receipt, no money received". No amounts, bank details, trustee names or 80G claims are added.

## Offline form fields
Name (required), mobile (required, 10-digit Indian), email (optional), purpose/category (existing list), expected amount (positive whole rupees, same limit as online), preferred method (Cash / Cheque), city/village (optional), message (optional, max 500). Checked in the browser and again on the server.

## Security and privacy
- New table `donation_interests`: row security on, no public policies, grants only to the server role. Donors cannot read anything back; only server code inserts.
- Basic abuse limits: server validation, length caps, and a hidden honeypot field. A heavier rate limit can come later if spam appears.
- Admin: email sign-in plus a separate `user_roles` table with an `admin` role, checked on the server. Admin pages sit behind sign-in. They show two separate lists and totals: "Verified online donations" (only `status = success` after the hash check) and "Offline interests (not received)". The totals are never added together.
- Interest status choices for the committee: new / contacted / closed. "Received" is not offered, so an interest can never count as a donation.

## Affected pages and buttons
- `/donate`: becomes the two-route landing. The online form stays the same (inline section or `/donate/online`; inline keeps it minimal).
- `/support`: the existing "Donate online" button text changes to point to the general donation portal. Nothing else changes.
- Home and `/connect`: unchanged. A link would only be added if you ask for one.
- New: `/admin/donations` (signed-in admins only).

## Phases (lowest credits first)
1. Offline interest: migration for `donation_interests`, a server function to save it, the form plus thank-you on `/donate`, copy in `event-content.ts`, validation tests.
2. Landing restructure: two-route cards, Test Mode badge, WhatsApp as secondary, `/support` button text.
3. Admin: auth (email + Google), `user_roles` + `has_role`, admin page with separate online/offline lists. You tell me which email becomes the first admin.
4. QA: tests (validation, cannot mark as received, separate totals), mobile 360/390/412 and desktop checks, one PayU sandbox run by the owner on the published test site only after trustee approval.

## Testing steps
- Run validation tests for blank, zero, decimal, bad mobile, and missing method.
- Submit an offline interest, confirm the thank-you, and check that the row exists and is not readable from the browser.
- Admin page: a non-admin is blocked; an admin sees the two separate sections.
- PayU stays Test Mode. Live keys and the live endpoint are not touched.

## Open questions
- Should the admin page be in phase 3 now, or later (committee could get a data export instead)?
- Which email should be the first admin?
- Should the offline thank-you show a committee contact number (88831)?

No publishing until trustee approval.
