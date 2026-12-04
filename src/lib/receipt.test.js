import { describe, expect, test } from "bun:test";
import { canIssueReceipt, receiptDeliveryDecision } from "./receipt";

describe("donation receipts", () => {
  test("TEST receipts are never emailed to donors", () => {
    expect(receiptDeliveryDecision("test", true)).toBe("test_suppressed");
    expect(receiptDeliveryDecision("test", false)).toBe("test_suppressed");
  });
  test("Live receipts stay unsent until a provider is configured", () => {
    expect(receiptDeliveryDecision("live", false)).toBe("not_configured");
    expect(receiptDeliveryDecision("live", true)).toBe("send");
  });
  test("receipts only for PayU-verified successes", () => {
    expect(canIssueReceipt({ status: "success", verified_at: "2026-12-01T00:00:00Z", mode: "live" })).toBe(true);
    expect(canIssueReceipt({ status: "success", verified_at: null, mode: "live" })).toBe(false);
    expect(canIssueReceipt({ status: "pending", verified_at: "2026-12-01T00:00:00Z", mode: "live" })).toBe(false);
  });
});

import { amountInWordsIndian } from "./receipt";
describe("receipt amount in words (Indian numbering)", () => {
  test("uses thousand, lakh and crore", () => {
    expect(amountInWordsIndian(1)).toBe("Rupees One Only");
    expect(amountInWordsIndian(11111)).toBe("Rupees Eleven Thousand One Hundred Eleven Only");
    expect(amountInWordsIndian(500000)).toBe("Rupees Five Lakh Only");
    expect(amountInWordsIndian(10000000)).toBe("Rupees One Crore Only");
    expect(amountInWordsIndian(12345678.5)).toBe("Rupees One Crore Twenty Three Lakh Forty Five Thousand Six Hundred Seventy Eight and Fifty Paise Only");
  });
});
