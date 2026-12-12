# Plan: Poster Maker at sjkmjotana.org/myposter

## What was inspected
- Poster Maker (snapshot e2dcd06d): same stack as this project (TanStack Start + Lovable Cloud). Public page `src/routes/index.tsx` (553 lines), canvas renderer `src/lib/poster.ts`, `src/components/poster/PosterCanvas.tsx` + `usePosterTemplate.ts`, form schema `src/lib/alumni.schema.ts`, server functions `src/lib/alumni.functions.ts`, opening geometry `src/assets/portrait-opening.json`, and 4 CDN asset pointers (the live renderer uses only `poster_template_1755_final.png`, 4.7 MB). It also has its own `/auth` and `/_authenticated/admin` for registrations, plus `has_role` in its own database.
- Its `registerAlumni` writes to `alumni_registrations` in **its own** Cloud database with the service-role client (duplicate mobile -> "duplicate"). The admin list, edit and delete also run against that database.
- Legacy Hub: TanStack file routes (`index, connect, support, donate.*, auth, _authenticated/*, api/*`); no `/myposter` yet. It already has `alumni`-free schema, its own `user_roles`/`has_role`, and the UI pieces the poster page needs (button, input, label, slider, alert, sonner, Noto Sans Gujarati font).

## Is a native /myposter route supported?
Yes. Adding `src/routes/myposter.tsx` creates the route at `https://sjkmjotana.org/myposter`, served by this app with no redirect and no Lovable subdomain in the address bar.

## The one decision that matters: where do registrations go?
A Lovable project can talk to only one Cloud backend in its server code. Using the poster project's database from here would mean putting its service-role key into this project as a secret. That key is not available on Lovable Cloud, so that option is not possible. These are the realistic options:

**Option A (recommended): move the data here, then retire the old form**
1. Create `alumni_registrations` here with the same columns and unique mobile constraint. RLS on, with no public policies, and inserts only from the server (same pattern as `donation_interests`).
2. Port `registerAlumni` to this project's server client.
3. Export the existing rows as CSV from the poster project's chat, upload them here, and import them once. Do a final re-export at cutover so nothing is lost.
4. Then point the old poster site at /myposter, or turn off its form so the two copies never split.
- Trade-off: one data move and a short cutover window. Admins see registrations here, so they need a new "Registrations" tab in the existing `/admin` (reusing `has_role`). No second `/auth` or admin route.

**Option B: poster only at /myposter, no saving**
Bring over the canvas, photo editing and JPEG download, but no registration form. No data implications. Trade-off: registrations stop being collected unless people use the old site.

**Option C: keep the poster project's database by having the old app accept form posts**
The poster project would add a public API endpoint, and /myposter would post to it. Trade-off: it needs changes in the other project, plus abuse protection and cross-project coordination, and two backends to run. Not low-risk.

## Files (for Option A; B skips the DB/server/admin items)
New:
- `src/routes/myposter.tsx` — copy of the poster `index.tsx`, with `createFileRoute("/myposter")`, its own head/meta and canonical URL `https://sjkmjotana.org/myposter`.
- `src/components/poster/PosterCanvas.tsx`, `src/components/poster/usePosterTemplate.ts` — unchanged.
- `src/lib/poster.ts`, `src/lib/alumni.schema.ts` — unchanged (pure logic).
- `src/lib/alumni.functions.ts` — only `registerAlumni` (public insert).
- `src/assets/portrait-opening.json`, plus `poster_template_1755_final.png` re-uploaded here as a new Lovable asset (downloaded from the poster project's preview URL), giving a new pointer file.
- Migration: `alumni_registrations` table + unique index on mobile + RLS with no policies.
- Optional: an admin Registrations tab (`src/lib/admin.functions.ts` + the admin route), re-checking `has_role` on the server.

Not touched: Home, Connect, Support, Donate, PayU, receipts, tickets, the auth route, the existing admin sections, global styles. Poster styles stay inside the route via a scoped `.poster-hub` wrapper, so they don't leak into the shared stylesheet.

## Preserving the look and photo behaviour
The renderer, opening geometry, fonts, clamp/zoom/drag logic and JPEG export are copied byte-for-byte. Only the import paths and the route ID change. The poster page relies on Tailwind defaults and shadcn tokens. This project's theme tokens may differ, so the poster colours get pinned inside `.poster-hub`, and the page is compared side by side in screenshots with the published poster site at 390px and 1280px.

## Risks and checks
- Spam inserts on a public form: same honeypot/validation pattern as support tickets (no backend rate limiting).
- Large template (4.7 MB): it loads only on /myposter.
- Verification: build/typecheck/tests, plus a browser check that a photo upload, drag/zoom and JPEG download match the original. No real registration is written during testing (mocked server function).
- Nothing is published until you approve.

## Needed from you
- Pick Option A, B or C.
- For A: confirm the admin Registrations tab, and who exports the CSV from the poster project.
- What should happen to the old poster site after cutover.
