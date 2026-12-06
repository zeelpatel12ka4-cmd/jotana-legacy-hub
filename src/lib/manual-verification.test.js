import { describe, expect, test } from "bun:test";
import { duplicatePayuIdProblem, manualVerificationInput, manualVerificationProblem } from "./manual-verification";

const input = { txnid: "SJKM4f263993dfffaf11e82689d9", mihpayid: "32192159216", amount: "1", paymentDate: "2026-12-01", note: "Checked PayU dashboard: captured success" };
const row = { mode: "live", status: "initiated", amount: 1, payu_mihpayid: null };
const today = "2026-12-06";

describe("manual PayU dashboard verification", () => {
  test("input requires numeric PayU ID, amount, date and audit note", () => {
    expect(manualVerificationInput.safeParse(input).success).toBe(true);
    for (const bad of [{ mihpayid: "abc" }, { mihpayid: "0123" }, { mihpayid: "" }, { amount: "" }, { amount: "1.234" }, { paymentDate: "01/12/2026" }, { note: "" }, { note: "ok" }, { txnid: "bad" }])
      expect(manualVerificationInput.safeParse({ ...input, ...bad }).success).toBe(false);
  });
  test("initiated or pending LIVE with exact amount and no conflicting ID is allowed", () => {
    expect(manualVerificationProblem(row, input, today)).toBeNull();
    expect(manualVerificationProblem({ ...row, status: "pending" }, input, today)).toBeNull();
    expect(manualVerificationProblem({ ...row, payu_mihpayid: "32192159216" }, input, today)).toBeNull();
    expect(manualVerificationProblem({ ...row, amount: 101 }, { ...input, amount: "101.00" }, today)).toBeNull();
  });
  test("refuses test mode, settled rows, amount mismatch, conflicting ID, bad or future dates", () => {
    expect(manualVerificationProblem({ ...row, mode: "test" }, input, today)).toBeTruthy();
    for (const status of ["success", "failure"]) expect(manualVerificationProblem({ ...row, status }, input, today)).toBeTruthy();
    expect(manualVerificationProblem(row, { ...input, amount: "1.01" }, today)).toBeTruthy();
    expect(manualVerificationProblem(row, { ...input, amount: "10" }, today)).toBeTruthy();
    expect(manualVerificationProblem({ ...row, payu_mihpayid: "999" }, input, today)).toBeTruthy();
    expect(manualVerificationProblem(row, { ...input, paymentDate: "2026-12-07" }, today)).toBeTruthy();
    expect(manualVerificationProblem(row, { ...input, paymentDate: "2026-02-30" }, today)).toBeTruthy();
  });
  test("a PayU ID already stored on a different donation is refused, on the same row is not", () => {
    expect(duplicatePayuIdProblem("SJKM0000000000000000000000ab", input.txnid)).toBe(
      "This PayU payment ID is already recorded on donation SJKM0000000000000000000000ab.",
    );
    expect(duplicatePayuIdProblem(input.txnid, input.txnid)).toBeNull();
    expect(duplicatePayuIdProblem(null, input.txnid)).toBeNull();
    expect(duplicatePayuIdProblem(undefined, input.txnid)).toBeNull();
  });
});
