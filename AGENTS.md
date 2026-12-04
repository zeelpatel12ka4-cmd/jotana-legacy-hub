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
- Provide full-size contact/social links below the Connect posters without expanding hotspot geometry, because mobile accessibility must not alter the approved artwork.

- Keep approved institutional photo mappings and gallery labels in event content; display real campus photos as institutional context, never as evidence of proposed buildings or historic events.
- Scope homepage reference treatments under `.home-hub` and store its identity assets in shared event content so other routes keep their approved presentation.
- PayU donations: mode and credentials are selected only inside server handlers, defaulting to TEST; Live requires explicit `PAYU_MODE=live` and an approved HTTPS host. Return verification uses the transaction's stored mode, reverse-hash/order matching, and captured server-to-server verification; successful rows are idempotent, unverifiable results stay pending, and the browser return alone never proves receipt. Keep `donations` RLS enabled with no public policies so private records remain server-only.
- Donation form schemas share `src/lib/donation-input.ts` and ordered purposes in event content, storing selections in existing category fields without rewriting history; collection purpose is derived only from its linked interest so it cannot diverge.
- Offline cash/cheque interests live in `donation_interests` (RLS, no policies, server insert via `src/lib/donation-interest.functions.ts`; schema in browser-safe `src/lib/donation-interest.ts`), separate from `donations`, because an interest is never money received and must never be counted as a donation.
- Admin access: `user_roles` + `has_role`; the first admin is self-claimed via SQL `claim_initial_admin()` which only accepts the caller's verified designated email; every admin server fn in `src/lib/admin.functions.ts` re-checks `has_role` before using the admin client, because route guards are UI only. Received totals use `summarizeOnline` (verified live successes only).
- Committee records use labelled cards below the large breakpoint and desktop tables above it, with display-none responsive visibility and a shared status control, so mobile records wrap without duplicate accessible content or divergent follow-up behavior.
- Offline collections: `offline_collections` (RLS, no policies, service_role only, FK to donation_interests) with a trigger making details immutable, deletes forbidden and status only pending→verified/reversed; only verified rows count as offline received, never mixed into online totals, because receipts need an audit trail.
- Donation receipts: numbers come only from SQL `issue_donation_receipt` (service_role, idempotent, separate TEST-R/SJKM-R sequences) after authoritative PayU verification; delivery goes through `src/lib/receipt-email.server.ts`, which stays disabled until an email sender exists and never emails TEST receipts; shared browser PDF rendering preserves Gujarati for admins and donors.
- Donor receipt access requires a seven-day HttpOnly Secure host-only transaction-bound cookie issued at LIVE initiation with a domain-separated HMAC using the existing server-only LIVE salt; txnid alone never authorizes private reads, preventing shared-result-link disclosure without changing payment fields or schema. Donor functions recheck verified LIVE success, omit email/phone, use no-store, and never send email; older/cleared-cookie payments retain admin receipt access.
- PayU payment webhooks use bounded form-encoded notifications, the existing reverse hash and stored-order checks, then mode-specific captured verification before guarded updates and the existing idempotent receipt function; this permits retry reconciliation without trusting event order or downgrading success.
- Legacy PayU verification matches `transaction_amount` (not discounted `amt`); admin rechecks require pending stored LIVE orders and matching stored PayU IDs, with guarded updates before idempotent receipts, so reconciliation cannot manually approve or downgrade donations.
- PayU webhook source-IP allowlist (`src/lib/payu-webhook-ip.ts`) trusts only the edge-injected `CF-Connecting-IP`, never X-Forwarded-For, and selects production/test lists by stored order mode; it logs reasons only and blocks only when `PAYU_WEBHOOK_IP_ALLOWLIST=enforce`, because the header's presence behind the hosting proxy must be observed on real deliveries before enforcement can safely reject callbacks.
- PayU webhook URLs (legacy and tokenized) share `payuWebhookPost` in `src/lib/payu-webhook-route.ts`, so every alias runs identical verification.
