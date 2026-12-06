# Production-readiness audit (read-only) — Jotana Legacy Hub

Nothing was edited, applied, published or changed. Findings below.

## 1. What would be deployed
- Latest saved commit (HEAD): `5a9ad6cd0da9eab2ecae7fcc7cb23af353cdb992` — this is what Publish would ship. Working tree clean.
- Live site: published 2026-12-05 13:51 UTC from commit `66d67cd`. Unpublished changes: yes.
- 6 commits not yet live: admin recheck for initiated donations, WhatsApp receipt sharing, donor download tracking, callback-first fix, English-only names, manual PayU-dashboard verification.
- Cannot verify: that the live site behaves identically to `66d67cd` at runtime (only the recorded commit is known).

## 2. Domain and PayU Live configuration
Verified from code:
- Live mode allowed only on hosts `sjkmjotana.org`, `www.sjkmjotana.org`, `amrutparv.sjkmjotana.org`; other hosts refuse Live.
- Return URLs (surl/furl) are built from the request's own address: `<host>/api/public/payu/return`. A donation started on www returns to www.
- Webhook paths: `/api/public/payu/webhook/b0bf15bc-...` and root UUID alias, both use the same secure handler.
- Secret names used: `PAYU_MODE`, `PAYU_LIVE_KEY`, `PAYU_LIVE_SALT`, `PAYU_TEST_KEY`, `PAYU_TEST_SALT`, `PAYU_WEBHOOK_IP_ALLOWLIST`, `LOVABLE_CRON_SECRET(_PREVIOUS)`, plus managed backend keys. No values were read.

Cannot verify (must be checked by owner in PayU dashboard):
- Webhook URL registered in PayU uses the primary host `https://sjkmjotana.org/...` (not the lovable.app address).
- Merchant key in PayU matches the stored Live key; Verify Payment API access is enabled (earlier calls returned 403 — still unresolved; cause unknown).
- Domain whitelisting in PayU covers all three hosts, or the site redirects to one primary host.
- Domain/SSL status not re-checked in this audit.

## 3. Migration 0009
- Required: yes. Manual verification writes `manual_verified_by`, `manual_verified_by_email`, `manual_verification_note` and source `manual_admin`. These columns do NOT exist in the database now (confirmed by query), so the feature would fail (safely, with a "database update required" message) if published.
- Schema impact: 3 nullable columns added; verification-source rule rebuilt to also allow `manual_admin`. No data rewritten.
- Safety: additive; columns use IF NOT EXISTS; rule drop/re-add is repeatable. Rebuilding the rule re-checks existing rows — safe as long as all rows use the two current sources or none (expected). Brief table lock only.
- It sits in `drizzle/pending`, outside the normal migration list — it must be applied deliberately with approval before or with the release.

## 4. Blockers and concerns
- Blocker: migration 0009 not applied — publish without it leaves manual verification broken.
- Concern: no unique rule on PayU payment ID; two admins could, at the same instant, attach one PayU ID to two donations. Recommend a unique index (separate approval).
- Concern: PayU Verify Payment API returns 403 in production; recovery button depends on it. Callback-first confirmation works without it.
- Concern: the ₹1 donation's callback failed `order_mismatch`; the exact field is unknown (new diagnostics only in unpublished code).
- Concern: manual verification relies on admin honesty; audit note and admin identity are recorded — confirm owner accepts this.
- Email receipts remain disabled (no sender) — by design.
- OK: admin functions re-check admin role on the server; donation tables have no public access; donor receipt needs the signed cookie; Live needs explicit `PAYU_MODE=live`.

## 5. Pre-release checklist
1. Owner approves release of the 6 commits.
2. Approve and apply migration 0009; confirm columns exist.
3. (Optional) approve unique PayU-ID rule.
4. In PayU dashboard: confirm webhook URL host, key, domain whitelist, Verify API access.
5. Run tests and typecheck on HEAD; confirm build OK.
6. Publish; confirm live commit equals `5a9ad6c`.

## Small-value end-to-end test (after publish)
1. On `https://sjkmjotana.org/donate`, donate ₹1 via UPI with an English name and real address.
2. Confirm result page shows verified success and receipt download.
3. In /admin: row is success, source `webhook_signed_captured`, new SJKM-R number; download, WhatsApp share.
4. Check webhook logs for `signed_capture: accepted`.
5. Manual verify test only on the old ₹1 initiated row, after cross-checking PayU dashboard (ID 32192159216, ₹1.00); confirm receipt issues once and a second attempt is refused.
6. Confirm ₹101 receipt SJKM-R-000007 unchanged.
