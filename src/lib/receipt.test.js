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
