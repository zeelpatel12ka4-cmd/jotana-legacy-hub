import { describe, expect, test } from "bun:test";
import { hashReceiptToken, newReceiptToken, normalizeIndianMobile, receiptTokenPattern, ticketLookupInput, ticketLookupOutcome, ticketReceiptCopy, ticketReceiptWhatsappUrl } from "./ticket-receipt";

describe("Indian mobile normalization", () => {
  test("adds 91 to valid numbers in common formats", () => {
    for (const p of ["9876543210", "09876543210", "919876543210", "+91 98765-43210"]) expect(normalizeIndianMobile(p)).toBe("919876543210");
  });
  test("rejects invalid numbers", () => {
    for (const p of ["", null, "5876543210", "98765", "98765432101", "abc9876543210"]) expect(normalizeIndianMobile(p)).toBeNull();
  });
});

describe("WhatsApp share URL", () => {
  const base = { phone: "9876543210", name: "ધવલ પટેલ", ticketNumber: "SJKM-TKT-000004", receiptUrl: "https://sjkmjotana.org/donate/receipt#t=abc" };
  test("opens the ticket's own chat with encoded bilingual message", () => {
    const r = ticketReceiptWhatsappUrl(base);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.url.startsWith("https://wa.me/919876543210?text=")).toBe(true);
    const text = decodeURIComponent(r.url.split("?text=")[1]);
    expect(text).toContain("ધવલ પટેલ");
    expect(text).toContain("SJKM-TKT-000004");
    expect(text).toContain(base.receiptUrl);
  });
  test("blocks invalid mobile or missing receipt", () => {
    expect(ticketReceiptWhatsappUrl({ ...base, phone: "12345" })).toEqual({ ok: false, error: ticketReceiptCopy.errPhone });
    expect(ticketReceiptWhatsappUrl({ ...base, receiptUrl: null })).toEqual({ ok: false, error: ticketReceiptCopy.errNotReady });
  });
});

describe("ticket + mobile self-service", () => {
  const t = { donor_phone: "9876543210", status: "resolved", receipt_txnid: "SJKM" + "a".repeat(24) };
  test("ready only when both match, resolved and receipt linked", () => expect(ticketLookupOutcome(t, "9876543210")).toBe("ready"));
  test("unknown ticket and wrong mobile look identical", () => {
    expect(ticketLookupOutcome(null, "9876543210")).toBe("no_match");
    expect(ticketLookupOutcome(t, "9876543211")).toBe("no_match");
  });
  test("unresolved or no receipt is denied", () => {
    expect(ticketLookupOutcome({ ...t, status: "under_review" }, "9876543210")).toBe("not_ready");
    expect(ticketLookupOutcome({ ...t, receipt_txnid: null }, "9876543210")).toBe("not_ready");
  });
  test("input requires ticket format and 10-digit mobile", () => {
    expect(ticketLookupInput.safeParse({ ticketNumber: "sjkm-tkt-000004", phone: "9876543210" }).success).toBe(true);
    expect(ticketLookupInput.safeParse({ ticketNumber: "4", phone: "9876543210" }).success).toBe(false);
    expect(ticketLookupInput.safeParse({ ticketNumber: "SJKM-TKT-000004", phone: "98765" }).success).toBe(false);
  });
});

describe("secure link token", () => {
  test("is random, 256-bit and stored only as a stable hash", async () => {
    const a = newReceiptToken(), b = newReceiptToken();
    expect(a).not.toBe(b);
    expect(receiptTokenPattern.test(a)).toBe(true);
    expect(await hashReceiptToken(a)).toBe(await hashReceiptToken(a));
    expect(await hashReceiptToken(a)).not.toBe(await hashReceiptToken(b));
    expect(receiptTokenPattern.test("SJKM-TKT-000004")).toBe(false);
  });
});
