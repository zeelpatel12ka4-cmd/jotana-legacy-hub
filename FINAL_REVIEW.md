# Committee launch review — 14 November 2026

## Corrections
- Seven Support project contribution buttons now use internal `/donate` links, including the screenshot's action.
- The personal-capacity contribution button also navigates to `/donate` instead of a page anchor.
- The existing combined online/cash/cheque CTA remains `/donate`.
- Homepage development contribution action now says “સહયોગ આપો” and opens `/donate`.
- WhatsApp actions are explicitly labelled information/contact/enquiry, not donation submission. The offline portal's separate “મદદ જોઈએ છે? WhatsApp પર સંપર્ક કરો” already met this requirement; “ઇચ્છા નોંધાવો” remains the actual submit action.
- Project-details navigation is labelled “વિકાસ સંકલ્પો જુઓ”, distinct from giving a contribution.
- No purpose query parameter existed, so project links deliberately use `/donate` without inferred mappings. Project names remain visible in cards and accessible button names.

## Files changed
- `src/routes/support.tsx`
- `src/components/event-hub.tsx`
- `src/lib/event-content.ts`
- `src/lib/support-config.ts`
- `src/lib/contribution-navigation.test.js`
- `AGENTS.md`, `roadmap.md`, this report

No schema, server-handler, credentials, hosting, payment or Connect artwork changes.

## Review and evidence
- Reviewed all content routes: `/`, `/connect`, `/support`, `/donate`, `/donate/result`, `/auth`, `/admin`; root and protected layout; shared homepage header/footer, Support footer, project buttons, offline collections, enquiry helpers, donation schemas, accounting, authenticated admin handlers, and PayU initiation/return/verification.
- All content routes already have distinct titles/descriptions, Open Graph titles/descriptions/type and Twitter cards. No metadata edits required.
- Browser checks passed at 1280, 360, 390 and 412 pixels: route loads, headings, horizontal overflow, images, in-page anchor targets, contribution link destinations, both donation choices, and signed-in admin tabs/filter. No JavaScript runtime errors observed.
- Actually clicked all ten contribution links (one Home, nine Support) at each size: **40 navigations**, each reaching the donation page.
- Both forms show the exact eleven approved purposes in order and default to General Donation; selecting another purpose works. Offline WhatsApp is separate from form submission.
- Signed-in admin shows purposes and the eleven-purpose filter plus historical categories; filter interaction and linked-purpose collection display were checked. The collection form has no independent purpose selector; opened and cancelled without saving.
- **65 automated tests passed, 0 failed, 188 assertions** across all eight test files. Tests cover purposes, validation, accounting boundaries, PayU verification and internal contribution destination.
- Latest automatic preview build: **build OK**. No separate manual typecheck/build was run: the environment runs compilation checks automatically.

## Data and payment safeguards
- Read-only counts before and after: **6 donations, all initiated/TEST; 1 existing interest; 0 collections**. No interest, collection or payment transaction was created, edited or deleted.
- All three financial tables still have RLS enabled and zero public policies. Existing server role checks precede privileged admin reads/mutations; unchanged.
- Initiation remains `https://test.payu.in/_payment`; authoritative verification remains the TEST service endpoint. Reverse hash, stored-order matching and captured provider verification remain necessary for new success. Unverified returns stay pending.
- TEST payments are excluded from real received totals. Interests are expected amounts, not received funds. Only verified collections count as offline received; outstanding is calculated per interest. Existing tests passed unchanged.

## Remaining risks and launch limitations
- Empty POST to the exact preview callback still returns **HTTP 401 before reaching the app**. Full payment return remains unverified; no checkout/payment was initiated in this review.
- Collection submission, verification/reversal and database-trigger rejection were not exercised because writes were forbidden. Read-only UI and existing logic/tests were checked.
- Existing `https://sjkm.org` institutional link returned **403** from this environment. This does not prove it is broken for ordinary visitors; retained rather than substituting an unapproved institutional URL. Other social/registration/Maps/WhatsApp destinations were reviewed for correct wiring, not fully exercised on their external services.
- Production `https://sjkmjotana.org` responded HTTP 200; not altered. Some existing canonical/share links still use the fixed Lovable published host; left unchanged to avoid unrelated URL/QR changes.
- No receipts, tax certificates, notifications, live credentials or deployment changes.
- Exact Lovable credit cost is not available from these checks; no image generation, dependency installation or deployment was used.

**Saved for preview verification only; nothing published.**