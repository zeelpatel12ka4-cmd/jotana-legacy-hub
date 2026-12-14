<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep all event copy and repeatable section data in `src/lib/event-content.ts` so trustee-approved updates remain centralized.
- Keep programme asset metadata in event content and reuse `ProgrammeDownloadActions` for same-origin original-file downloads and full-size viewing, so Home and Connect never offer divergent schedules.
- Keep this demo frontend-only; unfinished destinations use clearly identified placeholders rather than invented URLs or data.
- Donation intent never routes to WhatsApp: all contribution CTAs and project cards link to `/donate`, and public payment wording follows the server-reported `getPayuCheckoutMode`, because contact is not donation submission and mode copy must stay truthful.
- Use the internal donation destination in `src/lib/support-config.ts` for contribution CTAs; retain external WhatsApp only for explicitly labelled contact actions, because contact is not donation submission.
- Model institutional content with SJKM as the parent trust and its named institutions as one educational family, because “Jotana” is the place and campaign identity rather than the institution.

- Scope Digital Connect visual treatments and its local semantic palette under `.connect-hub` in the shared stylesheet so other routes retain their approved appearance.

- Render the latest approved Connect posters unchanged at their intrinsic ratios with poster-specific navigation and percentage hotspots centralized in event content; retain information sections and full-size image access below to preserve accessibility without overlaying artwork.
- Connect: full-size contact/social links below posters; never enlarge hotspots.

- Keep approved institutional photo mappings and gallery labels in event content; display real campus photos as institutional context, never as evidence of proposed buildings or historic events.
- Scope homepage reference treatments under `.home-hub` and store its identity assets in shared event content so other routes keep their approved presentation.
- Scope donation-page styling under `.donate-hub` to preserve other routes.
- PayU donations: mode and credentials are selected only inside server handlers, defaulting to TEST; Live requires explicit `PAYU_MODE=live` and an approved HTTPS host. Return verification uses the transaction's stored mode, reverse-hash/order matching, and captured server-to-server verification; successful rows are idempotent, unverifiable results stay pending, and the browser return alone never proves receipt. Keep `donations` RLS enabled with no public policies so private records remain server-only.
- Donation form schemas share `src/lib/donation-input.ts` and ordered purposes in event content, storing selections in existing category fields without rewriting history; collection purpose is derived only from its linked interest so it cannot diverge.
- Offline cash/cheque interests live in `donation_interests` (RLS, no policies, server insert via `src/lib/donation-interest.functions.ts`; schema in browser-safe `src/lib/donation-interest.ts`), separate from `donations`, because an interest is never money received and must never be counted as a donation.
- Admin access: `user_roles` + `has_role`; the first admin is self-claimed via SQL `claim_initial_admin()` which only accepts the caller's verified designated email; every admin server fn in `src/lib/admin.functions.ts` re-checks `has_role` before using the admin client, because route guards are UI only. Received totals use `summarizeOnline` (verified live successes only).
- Committee records: cards below lg, tables above (display-none visibility, shared status control) to avoid duplicate accessible content.
- Offline collections: `offline_collections` (RLS, no policies, service_role only, FK to donation_interests) with a trigger making details immutable, deletes forbidden and status only pending→verified/reversed; only verified rows count as offline received, never mixed into online totals, because receipts need an audit trail.
- Donation receipts: numbers come only from SQL `issue_donation_receipt` (service_role, idempotent, separate TEST-R/SJKM-R sequences) after authoritative PayU verification; delivery goes through `src/lib/receipt-email.server.ts`, which stays disabled until an email sender exists and never emails TEST receipts; shared browser PDF rendering preserves Gujarati for admins and donors.
- Donor receipt access needs a 7-day HttpOnly Secure host-only txn-bound HMAC cookie (LIVE salt, domain-separated) from LIVE initiation; txnid alone never authorizes reads. Donor functions recheck verified LIVE success, omit email but include the owner's address/mobile for the master receipt, use no-store, never email.
- PayU webhooks: bounded form body, reverse hash + stored-order match; signed success+captured from an allowlisted PayU IP (no conflicting stored PayU ID) records `webhook_signed_captured` without verify_payment, else verify_payment is required; guarded update then idempotent receipt, so acks never depend on the outbound API.
- Legacy PayU verify matches `transaction_amount`; admin rechecks need stored LIVE orders and matching PayU IDs, guarded updates, then idempotent receipts.
- Webhook IP allowlist (`src/lib/payu-webhook-ip.ts`) trusts only `CF-Connecting-IP`, picks lists by stored mode, and blocks only with `PAYU_WEBHOOK_IP_ALLOWLIST=enforce`, so callbacks are never broken by an unverified header.
- All PayU webhook URLs share `payuWebhookPost` (`src/lib/payu-webhook-route.ts`) so aliases verify identically.
- Receipts overlay approved artwork at fixed landscape size; store money_donor_name and PayU addedon date, never verification time.
- Support tickets (`support_tickets`, server-only) never touch donations; manual records use `manual_admin` + audit columns + unique PayU ID, so they stay attested and unduplicated.
- `/myposter` Poster Maker: renderer copied unchanged, theme scoped to `.poster-hub`, registrations in server-only `alumni_registrations`, so other routes stay untouched.
- Leaderboard CSV import only inserts new donors (server re-checks; name matches need admin confirmation), never updating totals.
- Pledges (`donor_pledges`, server-only) are never payments/totals/leaderboard rows; publishing needs consent + admin approval, then admin "add donor" after funds. Leaderboard ties keep entry order; slices are disjoint.
