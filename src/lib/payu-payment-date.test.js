import { expect, test } from "bun:test";
import { payuPaymentDate } from "./payu-payment-date";
test("provider transaction date remains blank when unavailable or invalid", () => {
  for (const value of [undefined, null, "", "2026-02-30 12:00:00", "today"]) expect(payuPaymentDate(value)).toBeNull();
  expect(payuPaymentDate("2026-12-05 16:17:00")).toBe("2026-12-05");
});