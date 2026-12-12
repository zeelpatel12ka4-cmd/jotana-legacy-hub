# Plan: Poster Maker at sjkmjotana.org/myposter

## What was inspected
- Poster Maker (snapshot e2dcd06d): same stack as this project (TanStack Start + Lovable Cloud). Public page `src/routes/index.tsx` (553 lines), canvas renderer `src/lib/poster.ts`, `src/components/poster/PosterCanvas.tsx` + `usePosterTemplate.ts`, form schema `src/lib/alumni.schema.ts`, server functions `src/lib/alumni.functions.ts`, opening geometry `src/assets/portrait-opening.json`, and 4 CDN asset pointers (the live renderer uses only `poster_template_1755_final.png`, 4.7 MB). It also has its own `/auth` and `/_authenticated/admin` for registrations, plus `has_role` in its own database.
- Its `registerAlumni` writes to `alumni_registrations` in **its own** Cloud database with the service-role client (duplicate mobile -> "duplicate"). The admin list, edit and delete also run against that database.
- Legacy Hub: TanStack file routes (`index, connect, support, donate.*, auth, _authenticated/*, api/*`); no `/myposter` yet. It already has `alumni`-free schema, its own `user_roles`/`has_role`, and the UI pieces the poster page needs (button, input, label, slider, alert, sonner, Noto Sans Gujarati font).

## Is a native /myposter route supported?
Yes. Adding `src/routes/myposter.tsx` creates the route at `https://sjkmjotana.org/myposter`, served by this app with no redirect and no Lovable subdomain in the address bar.

## Chosen approach: move registrations into this site
- Create `alumni_registrations` here with the same columns and the same unique mobile constraint as the poster project. RLS is on with no public policies; only the server inserts rows (same pattern as `donation_interests`).
- Port `registerAlumni` to this project's server admin client. A duplicate mobile number still returns "duplicate".
- Data move: someone exports all rows as a CSV from the poster project's chat and uploads it here. I import it once, keeping the original ids and created_at, and check the row counts. At cutover, a final re-export picks up any late rows (duplicates are skipped by id or mobile).
- After cutover the old poster site's form is turned off or points to /myposter, so the two never diverge. That change is made in the poster project's own chat.
- No service-role key is shared or exposed. This site's existing sign-in and admin roles are reused; the poster project's `/auth` and admin are not copied.

## Files
New:
- `src/routes/myposter.tsx` — copy of the poster `index.tsx`, with `createFileRoute("/myposter")`, its own head/meta and canonical URL `https://sjkmjotana.org/myposter`.
- `src/components/poster/PosterCanvas.tsx`, `src/components/poster/usePosterTemplate.ts` — unchanged.
- `src/lib/poster.ts`, `src/lib/alumni.schema.ts` — unchanged (pure logic).
- `src/lib/alumni.functions.ts` — only `registerAlumni` (public insert).
- `src/assets/portrait-opening.json`, plus `poster_template_1755_final.png` re-uploaded here as a new Lovable asset (downloaded from the poster project's preview URL), giving a new pointer file.
- Migration: `alumni_registrations` table + unique index on mobile + RLS with no policies.
- An admin Registrations tab (list, search, edit, delete, CSV export, ported from the poster admin) (`src/lib/admin.functions.ts` + the admin route), re-checking `has_role` on the server.

Not touched: Home, Connect, Support, Donate, PayU, receipts, tickets, the auth route, the existing admin sections, global styles. Poster styles stay inside the route via a scoped `.poster-hub` wrapper, so they don't leak into the shared stylesheet.

## Preserving the look and photo behaviour
The renderer, opening geometry, fonts, clamp/zoom/drag logic and JPEG export are copied byte-for-byte. Only the import paths and the route ID change. The poster page relies on Tailwind defaults and shadcn tokens. This project's theme tokens may differ, so the poster colours get pinned inside `.poster-hub`, and the page is compared side by side in screenshots with the published poster site at 390px and 1280px.

## Risks and checks
- Spam inserts on a public form: same honeypot/validation pattern as support tickets (no backend rate limiting).
- Large template (4.7 MB): it loads only on /myposter.
- Verification: build/typecheck/tests, plus a browser check that a photo upload, drag/zoom and JPEG download match the original. No real registration is written during testing (mocked server function).
- Nothing is published until you approve.

## Needed from you
- The CSV export of `alumni_registrations` from the poster project's chat, uploaded here.
- When to cut over the old poster site.
