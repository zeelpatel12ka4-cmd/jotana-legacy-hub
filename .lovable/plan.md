# Jotana Amrut Mahotsav 2026 Demo

## Goal
Build a polished, mobile-first digital visiting card and mini website for today’s trustee meeting. It will present the 75-year educational legacy, reunion, celebration, and future-development opportunities without relying on the existing external website.

## Experience
- Create an impressive first screen with Gujarati and English event identity, an elegant 75-year emblem placeholder, dates, organiser, and a subtle Demo indicator.
- Use a premium heritage-meets-education visual system: deep maroon, navy, warm gold, ivory, refined typography, fine borders, restrained motion, and accessible contrast.
- Add a compact mobile action bar for Register, WhatsApp, Call, Location, and Share.
- Keep the page uncluttered, fast to scan, and suitable for trustees, alumni, parents, teachers, and donors.

## Content Sections
- Event identity, dates, and “75 Years of Education • Legacy • Reunion • Celebration”.
- About, 75-year journey, programme highlights, alumni connection, gallery, social placeholders, contacts, location, downloads, and a prominent sharing section.
- Future Development & Donation cards for all seven requested initiatives, presented as future opportunities without payment links.
- A QR code generated in the browser from the current public page URL, plus Copy Link.

## Interactions
- Make all three supplied WhatsApp numbers real clickable links.
- Keep registration, map directions, social channels, downloads, donation support, and other unfinished destinations as tasteful “Link will be connected” actions.
- Use native sharing where available, with copy-link fallback and clear confirmation.
- Use reusable content data and section components so details can be updated easily later.

## Technical Details
- Implement the page at `/` using the existing React and TanStack setup.
- Add a lightweight QR library and use only front-end state; no authentication, database, or domain setup.
- Define all colors, typography, spacing treatments, shadows, and motion as semantic design tokens in the global stylesheet.
- Add event-specific page metadata and verify the page at desktop and phone sizes, including actions, QR rendering, Gujarati text, and absence of overflow.
