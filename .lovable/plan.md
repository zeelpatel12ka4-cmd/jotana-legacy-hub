# Final Connect poster integration

## Scope
- Update only `/connect` and its necessary poster assets/link-coordinate data. Preserve Home, Support, existing destinations, artwork, and payment deferral. Do not publish.
- Display the two newly supplied, unchanged 1024×1536 PNG posters consecutively, without cropping, distortion, extra header artwork, or a gap.
- Retain existing information sections and accessible contact links below the posters; do not recreate poster lettering on top of the images.

## Links and accessibility
- Align six percentage-based navigation hotspots on Part 1: Home `/`, existing alumni form, Support `/support`, existing approved memory WhatsApp message to 919081388832, supplied Maps URL, and supplied Community URL.
- Align Part 2 Community, Instagram, Facebook, YouTube, website, three separate Call/WhatsApp pairs, and development CTA `/support`.
- Keep institution illustrations unlinked. Preserve keyboard focus indicators and descriptive accessible labels.
- Provide discreet image-opening controls below the posters for full-size inspection; preserve browser pinch zoom. Keep the existing larger contact controls for small screens.

## Files affected
- `src/routes/connect.tsx`: poster imports/dimensions, aligned hotspot rendering, remove redundant visible header, and full-size image access.
- `src/lib/event-content.ts`: Connect-specific six-row mappings and percentage coordinates only; shared non-Connect copy remains unchanged.
- Two new `.asset.json` pointers in `src/assets/` for exact uploaded PNGs; retain old assets rather than deleting them.
- Existing content tests: add assertions for the explicitly required destinations and contact-role numbers.
- Supporting project records: update the existing architecture rule, requirement memory, and roadmap as needed.
- Existing focus styles will be reused; change Connect-scoped CSS only if verification shows it is necessary.

## Verification
- Run the existing relevant tests.
- Check 320, 360, 390, 412, and 1280px: both images load in order, retain 2:3 proportions, touch areas align without overlap, and no horizontal overflow or console errors.
- Exercise every hotspot locally to verify its actual navigation target, including calls and WhatsApp; check both internal destination pages load.
- External-service availability will be reported separately from verified URL mapping; login walls or provider restrictions are not proof of broken links.
- Report changed files, results, and preview URL. Nothing will be published.