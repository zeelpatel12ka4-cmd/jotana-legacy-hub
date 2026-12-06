import { describe, expect, test } from "bun:test";
import { indianWhatsappNumber, receiptWhatsappLink } from "./whatsapp-receipt";
describe("receipt WhatsApp number", () => {
  test("accepts Indian 10-digit mobiles in common formats", () => {
    for (const p of ["9081388830", "+91 90813 88830", "919081388830", "09081388830", "90813-88830"]) expect(indianWhatsappNumber(p)).toBe("919081388830");
  });
  test("rejects invalid numbers so no chat opens", () => {
    for (const p of ["", null, "12345", "5081388830", "90813888301", "abcdefghij"]) expect(indianWhatsappNumber(p)).toBeNull();
    expect(receiptWhatsappLink("123", "A", "SJKM-R-1")).toBeNull();
  });
  test("link targets donor and mentions the receipt number", () => {
    const l = receiptWhatsappLink("9081388830", "Donor", "SJKM-R-000009");
    expect(l?.startsWith("https://wa.me/919081388830?text=")).toBe(true);
    const msg = decodeURIComponent(l ?? "");
    expect(msg).toContain("SJKM-R-000009"); expect(msg).toContain("will be attached separately"); expect(msg).not.toContain("shared with this message");
  });
});
