# Smart QR / Digital Connect Page

## Goal
Add a lightweight, mobile-first `/connect` page to the existing Jotana Amrut Mahotsav 2026 project without changing the homepage.

## Page
- Reuse the existing maroon, gold, ivory, typography, and 75-year brand treatment.
- Show the Gujarati event name, English supporting line, “ONE QR • EVERYTHING JOTANA,” and the confirmed dates and years.
- Add large thumb-friendly actions in the requested order: homepage, WhatsApp help desk, Instagram, Facebook, Alumni registration, SJKM website, location, and contact/help desk.
- Give the final help-desk item separate Call and WhatsApp actions for 90813 88831.
- Open external destinations safely in new tabs; use the internal `/` route for the main hub.
- Keep the page frontend-only, with no QR image, YouTube, donation, authentication, forms, or new packages.

## Technical details
- Create one new TanStack route at `src/routes/connect.tsx` with unique page metadata.
- Reuse values from `src/lib/event-content.ts` rather than duplicating existing URLs and event details.
- Use existing semantic design tokens and icon library; keep all styling local to the new page’s markup.
- Verify `/connect` at mobile and desktop widths for link targets, readable layout, and no horizontal overflow.
