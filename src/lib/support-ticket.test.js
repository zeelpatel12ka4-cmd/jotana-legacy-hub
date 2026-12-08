import { describe, expect, test } from "bun:test";
import { canRegenerateReceipt, duplicatePayuMessage, manualDonationInput, supportTicketInput, ticketFieldErrors, ticketUpdateInput } from "./support-ticket";
import { donationPurposes, supportTicketContent } from "./event-content";

const ok = { name: "ધવલ પટેલ", phone: "9876543210", email: "", problemType: "receipt_not_received", reference: "", description: "" };
describe("support ticket input", () => {
  test("accepts Gujarati and English names, optional email/reference/description", () => {
    expect(supportTicketInput.safeParse(ok).success).toBe(true);
    expect(supportTicketInput.safeParse({ ...ok, name: "Dhaval Patel", description: "રકમ કપાઈ" }).success).toBe(true);
  });
  test("rejects missing name, bad mobile, bad email, unknown problem type, filled honeypot", () => {
    expect(supportTicketInput.safeParse({ ...ok, name: "" }).success).toBe(false);
    expect(supportTicketInput.safeParse({ ...ok, phone: "12345" }).success).toBe(false);
    expect(supportTicketInput.safeParse({ ...ok, email: "x@" }).success).toBe(false);
    expect(supportTicketInput.safeParse({ ...ok, problemType: "refund" }).success).toBe(false);
    expect(supportTicketInput.safeParse({ ...ok, website: "spam" }).success).toBe(false);
    expect(supportTicketInput.safeParse({ ...ok, description: "a".repeat(1001) }).success).toBe(false);
  });
  test("errors are English first, then ' – ' Gujarati", () => {
    const e = ticketFieldErrors({ ...ok, phone: "1" });
    expect(e.phone).toBe(supportTicketContent.errPhone);
    expect(supportTicketContent.heading).toBe("Payment or Receipt Problem? – પેમેન્ટ અથવા રસીદ સંબંધિત સમસ્યા?");
  });
  test("status updates allow only the five statuses", () => {
    const id = "00000000-0000-4000-8000-000000000000";
    for (const s of ["new", "under_review", "awaiting_information", "resolved", "rejected"]) expect(ticketUpdateInput.safeParse({ id, status: s }).success).toBe(true);
    expect(ticketUpdateInput.safeParse({ id, status: "paid" }).success).toBe(false);
  });
});

describe("regenerate receipt eligibility", () => {
  test("only LIVE + success + verified_at", () => {
    expect(canRegenerateReceipt({ mode: "live", status: "success", verified_at: "2026-12-01" })).toBe(true);
    expect(canRegenerateReceipt({ mode: "test", status: "success", verified_at: "2026-12-01" })).toBe(false);
    expect(canRegenerateReceipt({ mode: "live", status: "initiated", verified_at: null })).toBe(false);
    expect(canRegenerateReceipt({ mode: "live", status: "success", verified_at: null })).toBe(false);
  });
});

describe("manual donation record", () => {
  const m = { name: "Dhaval Patel", address: "Jotana, Mehsana, Gujarat", phone: "9876543210", email: "", amount: "101", category: donationPurposes[0], paymentDate: "2026-12-01", payuId: "32192159216", attested: true };
  test("requires attestation, numeric PayU ID and non-future date", () => {
    expect(manualDonationInput.safeParse(m).success).toBe(true);
    expect(manualDonationInput.safeParse({ ...m, attested: false }).success).toBe(false);
    expect(manualDonationInput.safeParse({ ...m, payuId: "abc" }).success).toBe(false);
    expect(manualDonationInput.safeParse({ ...m, paymentDate: "2999-01-01" }).success).toBe(false);
    expect(manualDonationInput.safeParse({ ...m, address: "Kadi" }).success).toBe(false);
  });
  test("blocks a PayU ID already on a donation", () => {
    expect(duplicatePayuMessage({ txnid: "SJKMabc" })).toContain("already recorded on donation SJKMabc");
    expect(duplicatePayuMessage(null)).toBeNull();
  });
});

import { ticketReceiptTarget as target } from "./support-ticket";
import { test as t2, expect as e2 } from "bun:test";
t2("ticket receipt actions only for LIVE successful verified donations", () => {
  const ok = { txnid: "SJKMa", mode: "live", status: "success", verified_at: "2026-12-07" };
  e2(target(ok)).toBe("SJKMa");
  e2(target({ ...ok, status: "pending" })).toBe(null);
  e2(target({ ...ok, status: "failed" })).toBe(null);
  e2(target({ ...ok, mode: "test" })).toBe(null);
  e2(target({ ...ok, verified_at: null })).toBe(null);
  e2(target(null)).toBe(null);
});

import { offlineDonationInput, offlineThankYouWhatsappUrl } from "./support-ticket";
describe("offline admin donation", () => {
  const base = { name: "Dhaval Patel", phone: "9876543210", email: "", address: "12 Station Road, Jotana", amount: "501", category: donationPurposes[0], paymentDate: "2026-12-01", method: "cash", reference: "", attested: true };
  test("requires confirmation that funds were received", () => {
    expect(offlineDonationInput.safeParse(base).success).toBe(true);
    expect(offlineDonationInput.safeParse({ ...base, attested: false }).success).toBe(false);
  });
  test("cheque requires a cheque number; only the four methods are allowed", () => {
    expect(offlineDonationInput.safeParse({ ...base, method: "cheque" }).success).toBe(false);
    expect(offlineDonationInput.safeParse({ ...base, method: "cheque", reference: "004512" }).success).toBe(true);
    expect(offlineDonationInput.safeParse({ ...base, method: "payu" }).success).toBe(false);
  });
  test("rejects future date and bad mobile", () => {
    expect(offlineDonationInput.safeParse({ ...base, paymentDate: "2999-01-01" }).success).toBe(false);
    expect(offlineDonationInput.safeParse({ ...base, phone: "12345" }).success).toBe(false);
  });
  test("WhatsApp link opens donor chat without any receipt link", () => {
    const url = offlineThankYouWhatsappUrl("9876543210", "Dhaval", "SJKM-R-000010");
    expect(url.startsWith("https://wa.me/919876543210?text=")).toBe(true);
    expect(decodeURIComponent(url.split("?text=")[1])).not.toContain("http");
    expect(offlineThankYouWhatsappUrl("123", "x", null)).toBe(null);
  });
});
