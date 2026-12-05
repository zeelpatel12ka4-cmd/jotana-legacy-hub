# Approved receipt master integration

The website uses the original 3508 × 2480 artwork extracted losslessly from the uploaded PDF, with fitted donation-data overlays on its blank lines. No wording, logos, signatures, legal text, borders or footer were redrawn. The uploaded PDF remains unmodified (SHA-256 `6cc5ed4bbeecb1475d44dc07c3f34073c688f206070579116ad38e23a4be5d2e`).

## Changed files
- `src/assets/approved-receipt-master.png.asset.json`: original artwork asset pointer.
- `src/lib/receipt-template.ts` and `.test.js`: date/amount/address/mobile/purpose mapping and six mapping tests.
- `src/components/receipt-sheet.tsx`: shared artwork renderer and landscape jsPDF export using html-to-image.
- `src/components/donor-receipt.tsx` and `donation-receipt.tsx`: fixed-format scrolling previews; admin export failure feedback.
- `src/lib/receipt.ts` and `donor-receipt.functions.ts`: owner-authorized mobile field returned only through the existing receipt-access check; email remains excluded from donor receipt data.
- `src/styles.css`: fixed landscape coordinates, field fitting, TEST notice and print rules.
- `AGENTS.md`, `roadmap.md`, and this report: integration constraints and validation status.

## Checks performed
- `bun test src/lib/*.test.js`: **137 passed, 0 failed**, 16 files.
- Managed preview build: **build OK**, latest checked entry 2026-12-05 03:02:11 UTC. No separate manual build/typecheck was run.
- Browser-only synthetic donor and admin download buttons: both produced PDFs, no page errors, no page overflow at 360px. Server responses were mocked; no donation records were created or changed.
- PDFs rasterized with `pdftoppm`, visually inspected with the file viewer: Gujarati donor/address characters, both original logos/signatures, receipt number/date, amount/Indian words, purpose and footer render correctly. Large amount words and a long Gujarati address fit without clipping.
- `pdfinfo`: one page, 841.89 × 595.28 points, A4 landscape.
- Browser Print initially produced a blank page because the existing hide-all selector overrode receipt visibility. Corrected selector specificity, regenerated and visually confirmed the complete landscape receipt.
- TEST sample retains a prominent red not-a-real-receipt notice in unused bottom space without covering printed artwork.

## Boundaries and remaining limitations
- Existing PayU checkout, callbacks, verification, receipt numbering/idempotency, admin authorization and donor ownership cookies were not changed.
- Public donation status still excludes donor name/address/mobile/email. Mobile is included only in the protected owner receipt response to populate the approved line.
- `હસ્તે` stays blank unless `received_via` is separately supplied. No representative is invented.
- Actual provider payment date is not stored in the current receipt data. `payment_date` is supported by the renderer but remains blank when unavailable; verification/issuance dates are not substituted. Capturing the authoritative provider payment date would require a separate compatible payment-data change, intentionally outside this design-only update.
- Old missing addresses render as a blank line.
- Authenticated real-record downloads and a new real payment were not exercised: testing used synthetic browser responses to avoid modifying historical records or initiating payment. Existing access/security tests pass.
- The PDF is a high-resolution image-based page, preserving Gujarati appearance but not searchable text.
- No database migration, payment, secret change or publishing occurred.