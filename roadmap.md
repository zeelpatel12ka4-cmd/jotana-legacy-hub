# Current draft work
- [x] Optional private mobile and confirmed direct cumulative-total replacement: 15 focused tests, managed typecheck and production build passed; signed-in browser checks verified two missing mobiles, normalized duplicate rejection, confirmation/cancel, preserved details, unchanged increment action and public rank 4→2 with podium refresh. Temporary test donors removed. Draft-only migrations allow NULL mobile and enforce public SELECT-only permissions; no acceptance or publishing.
- [x] Added an isolated admin-maintained Donation Leaderboard at `/donation-leaderboard`, with no reads or writes to existing donation/payment records; verified signed-in admin CRUD, normalized-mobile duplicate prevention, atomic cumulative totals, public-only projection, deterministic ranking, responsive UI and reduced motion. 207 tests and production build passed; temporary entries removed and no donors remain.
- [x] Reapplied draft-only files after update; retained official QR, spam trap, exact renderer, scoped styling, paged search/CSV plus the app's deletion controls, canonical URL and address fallback. 196 tests, managed build and 390/1280px mocked JPG checks passed.
- [ ] Update reconciliation needs explicit review: inherited 0012_alumni_registrations already creates the table, so the draft's duplicate CREATE was preserved as comments in renumbered 0013_create_alumni_registrations with its snapshot chained after main; stricter database constraints require a separately reviewed additive change. Inherited generated types were retained intentionally, not overwritten with an older draft schema. No database changes ran during this update.
- [x] Replaced the sole embedded QR with https://sjkmjotana.org/myposter inside its white square; all outside pixels identical, original 1755×1920 artwork preserved; no dynamic QR found.
- [x] Server spam-trap rejection and duplicate/admin mock tests passed; 196 total tests, targeted lint, managed typecheck and production build passed; 390/1280px registration mocks, hard refresh and downloaded JPG QR scans passed; unsigned admin access denied. Real registration and signed-in admin records remain unverified pending migration approval; scan tool covers main only.
- [ ] Ad-hoc rate limiting waits on owner confirmation of its non-distributed limitations; no standard backend limiter exists.
- [x] Integrate the exact source Poster Maker at /myposter with scoped styles.
- [x] Add server-only registration and existing-admin list/search/CSV, with unapplied migration source.
- [x] Run mocked tests, responsive preview checks, typecheck/lint/production build: 194 tests passed; 390/1280px JPG flow passed; managed typecheck/build OK; production build passed; lint has one inherited component-export warning, no errors.
- [x] Applied approved source byte-exact as 0012_create_alumni_registrations in this draft's isolated backend; journal/history hash, columns, constraints, two unique indexes, RLS and absence of public policies verified; no row writes, imports or notification tests. 21 focused tests and managed build passed.
- [ ] Real registration end-to-end remains untested; this turn used schema verification only. Published app unchanged; accepting the draft would carry the recorded structural change, not draft data.

# Roadmap
- [x] Made only the online Purpose dropdown comfortably readable on desktop with an accessible maroon/gold listbox: 16px options, 48px minimum rows, wrapped long names and input-aligned width. Native mobile styling, exact 11-purpose order, General Donation default, validation and submitted category state preserved. Mouse, touch, arrows, Enter, Escape, focus and responsive browser checks passed; 7 focused tests, typecheck and managed build passed. No payments, backend changes or publishing.
- [x] Updated /donate with the supplied student banner, maroon/gold choice cards, larger form, gold heading and curved header/footer. 144 tests and managed build pass; screenshots reviewed at 360/390/412/1016/1280px with no overflow; actual preview has no runtime errors. Online styling checked with browser-only mode simulation; payment/backend behavior unchanged, no publishing.
- [x] Refined /donate with exact Gujarati appeal, neutral PayU copy, placeholders and framed cards; 144 tests and managed build pass. Fields, defaults, validation, contacts and accordion checked at 360/390/412/1280px with browser-only LIVE simulation; actual blocked-preview check has no runtime errors. No payments, backend/data or publishing changes.
- [x] Restyled /donate with ivory, maroon/gold and approved campus imagery; preserved fields, validation, flows and contacts. 144 tests pass, managed build OK, desktop/mobile layouts and accordion verified; online styling checked with browser-only mode simulation because preview host remains blocked. No payments, records, configuration or publishing changes.
- [x] Latest blank receipt sample integrated; separate money-donor name and trusted PayU date storage added without backfill. 142 tests pass; identical synthetic donor/admin PDFs and Print visually verified as A4 landscape; address validation unchanged, no historical rows changed or publishing. Real-payment receipt checks remain owner-dependent.
- [x] Integrate the owner-approved landscape receipt master; 137 tests pass, preview build OK, synthetic donor/admin button downloads and browser Print visually verified as one-page landscape A4. Original PDF, payments and donation rows unchanged; not published. Actual payment date remains blank because it is not stored separately from verification time.
- [x] Correct legacy PayU transaction_amount validation and add guarded admin pending-LIVE rechecks; 99 synthetic tests and managed build passed; mocked admin button/diagnostic checked at 360/1280px. No PayU calls, payments, donation-record changes or deployment; real reconciliation remains intentionally unexecuted.
- [x] Add a signed PayU payment webhook with independent verification and idempotent receipt issuance; 91 tests and managed build passed, running endpoint rejected unsupported input with HTTP 415; no payments, record changes or deployment. Real PayU delivery awaits deployment and provider registration.
- [x] Add private same-browser receipt PDF downloads for verified LIVE results; 79 tests and managed build passed, synthetic browser PDF downloads/state checks passed at 360/1280px, real endpoint denies txnid-only access. No payments, records, configuration, callback or publishing changes; full real-payment return remains owner-dependent and untested.
- [x] Add the owner-supplied detailed programme to Home Downloads and Home/Connect schedule sections; original-file downloads match the upload byte-for-byte, 69 tests and automatic build passed, four public pages checked at 360/1280px; no publishing or financial changes. Connect buttons remain outlined per owner confirmation. Uploaded artwork retains its printed 1952–2025 range; editable website range remains approved 1952–2026.
- [x] Owner preview pass: new homepage opening screen + donation section, WhatsApp donation enquiries removed from Home/Support/Donate, mode-aware payment wording and trust notes; 69 tests passed, no overflow at 360/412/1280. Lovable badge (project setting) and production LIVE mode left untouched; not published.
- [x] Corrected PayU TEST verification fetch for Cloudflare Workers; all 65 existing tests and the managed build passed.
- [x] Dormant, domain-gated Live checkout/verification code (TEST default, PAYU_MODE unset); PAYU_SETUP.md restored; tests, typecheck and build re-run.
- [ ] Live launch: blocked on owner — confirm merchant-borne fees in PayU, verify production callback reachability, approve setting PAYU_MODE=live and publishing.
- [x] Final launch review: all contribution CTAs resolve to /donate; 65 tests and automatic build passed; seven public/admin views checked at 360/390/412/1280px, including 40 actual CTA clicks and signed-in filtering/collection purpose display. Records unchanged (6 initiated TEST payments, 1 interest, 0 collections); callback still blocked by preview HTTP 401. No publishing.

- [x] Committee demonstration: approved purposes, inherited collection purpose, segregated test accounting and authoritative TEST PayU verification; 64 tests and automatic build passed, signed-in admin and donor forms checked at 360/390/412/1280px without writes or publishing. Full PayU return remains unverified: preview callback hosting returns 401; no payment was created or completed.

- [x] Make committee records readable as mobile cards while preserving desktop tables and all donation/access rules; 54 tests, clean preview build, authenticated empty-state and browser-only sample-record checks at 360/390/412/1280px passed without publishing or donor-data writes.

- [x] Apply approved Support-only proposal/donor corrections, genuine institutional context photos, project WhatsApp enquiries, same-page scroll and validated custom amount; 38 tests and 360/390/412/1280px checks passed without publishing. New hostel, Sanskar centre and educational support are text-only; all figures remain pending trustee confirmation. Industry 4.0 remains separate outside Support, unchanged by scope.

- [x] Integrate final October 16 Connect posters unchanged, update six-row navigation and Part 2 hotspots; 14 tests and 320/360/390/412/1280px browser checks passed without publishing. External provider availability remains separate from verified hotspot destinations.

- [x] Apply owner-confirmed 1952–2026 / running 75th-year wording, uncropped memory framing, general WhatsApp tile 88830, neutral project captions, and safe contact/social targets; verify without publishing. Hostel artwork still contains “Donor Name Here”; owner replacement is required to remove it without losing building details.

- [x] Confirm the seven uploaded development photos remain assigned in existing project order, including the owner-confirmed AI Lab image.
- [x] Add four titled memory photos (classroom, 1957 teachers, staff group, students) to the memories gallery on /support with owner-approved headings.

- [x] Match the homepage reference using the existing campus photo and supplied official logo; preserve all other routes and links.
- [x] Verify homepage mobile/desktop, six institutions, favicon, and unchanged Connect/support; do not publish.

- [x] Apply final master: six approved institutional photos and exact names; concise homepage; verified links and proposal safeguards.
- [x] Verify all three routes, mobile/desktop, unchanged Connect and QR; report pending trustee confirmations without publishing.

- [x] Build premium mobile-first event hub at `/`
- [x] Add all requested editable sections and placeholder interactions
- [x] Add real WhatsApp links and mobile action bar
- [x] Generate QR code from current public URL with copy/share actions
- [x] Add event-specific metadata and Gujarati typography
- [x] Verify desktop and mobile layouts, interactions, and build status
- [x] Replace the Development & Donation section with trustee-provided Gujarati project proposals
- [x] Retain five future-vision initiatives as clearly marked secondary cards
- [x] Verify Gujarati typography, mobile scanning, placeholders, and preview health
- [x] Upgrade hero and story flow with premium education-focused imagery
- [x] Rework legacy, reunion, future projects, gallery, help desk, and sharing experiences
- [x] Add restrained scroll reveals, lightbox, and mobile-first interaction polish
- [x] Verify all preserved links, placeholders, QR behavior, and responsive layouts
- [x] Strengthen the opening screen, legacy journey, and mobile navigation
- [x] Add SJKM principles, Jotana Today, people, and Mahotsav editorial sections
- [x] Connect verified alumni, social, email, WhatsApp, and Google Maps destinations
- [x] Verify visual quality and interactions at 360px, 390px, 412px, and desktop
- [x] Add and verify the lightweight `/connect` Digital Connect page without changing the homepage
- [x] Refine `/connect` visual identity, future link, and three-number help desk

- [x] Build and integrate the `/support` Future Development experience
- [x] Route `/connect` and homepage support actions to `/support`
- [x] Keep the Smart QR destination on `/connect`
- [x] Verify `/support` and affected links on mobile and desktop
- [x] Complete `/support` implementation, integration, metadata, accessibility, and verification in one pass
- [x] Redesign `/support` as an editorial legacy-to-future campaign and verify it without changing `/connect` or its QR destination
- [x] Make `/connect` the community-first launch hub, soften homepage support entries, and verify all launch paths
- [x] Add and verify the official WhatsApp Community action on `/connect`
- [x] Route current payment-intent actions to the primary WhatsApp enquiry flow
- [x] Refine `/connect` story wording and route memory sharing to the dedicated WhatsApp number
- [x] Correct SJKM institutional hierarchy and educational-family positioning across `/`, `/connect`, and `/support`
- [x] Verify corrected content and preserved links at mobile width

- [x] Show exact two uploaded posters on /connect with accessible responsive hotspots; preserve verified links and check 360px, 390px and desktop.

- [x] PayU Test Mode hosted checkout (waiting on owner test key/salt) on /support: Cloud DB, server hash, verified return/webhook, owner setup notes; no live keys, no publish.

- [x] Donation portal phase 1–2: /donate two-choice landing, cash/cheque interest form saved privately, /support CTA to /donate, WhatsApp secondary
- [x] Admin view of online donations vs offline interests (role claim pending owner first Google sign-in)
- [ ] Phase 4: offline test passed and cleaned up; PayU test checkout reached — waiting on owner to complete one PayU test payment
- Offline collections & reconciliation in admin (offline_collections table, verify/reverse, per-interest outstanding) — done
