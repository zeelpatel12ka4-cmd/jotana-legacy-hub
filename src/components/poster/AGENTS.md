# Poster integration
- Keep /myposter first-party with .poster-hub styles and original canvas geometry, so artwork and other routes remain unchanged.
- Alumni registration shares a client/server schema and uses server-only inserts; admin reads check has_role before the privileged client, because route guards alone are not authorization.
- Apply alumni schema changes only through the migration tool using the reviewed source; generated types and migration history remain tool-owned, because draft acceptance must carry a recorded migration.
- Replace embedded QR modules only inside the original white QR panel and verify pixels outside the replacement are identical, because approved artwork must not be regenerated.
- Validate the hidden registration spam trap on the server before inserting and omit it from stored rows; it deters simple bots but is not rate limiting.
