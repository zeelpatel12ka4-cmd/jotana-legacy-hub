import { describe, expect, test } from "bun:test";
import { callbackOrderMismatches, matchesCallbackOrder, verifiedPayuPayment, verifyPaymentHashString, PAYU_TEST_VERIFY_ENDPOINT, PAYU_LIVE_VERIFY_ENDPOINT, getPayuVerificationEndpoint, shouldProcessPayuReturn } from "./payu-verification";

const row = { txnid: "SJKM000000000000000000000001", amount: 10, donor_name: "Test Donor", donor_email: "test@example.com", category: "General Donation", mode: "test" };
const callback = { key: "TEST_KEY", txnid: row.txnid, amount: "10.00", productinfo: "SJKM Donation", firstname: row.donor_name, email: row.donor_email, udf1: row.category };
const tx = { txnid: row.txnid, transaction_amount: "10.00", productinfo: "SJKM Donation", firstname: row.donor_name, udf1: row.category, mihpayid: "123", status: "success", unmappedstatus: "captured", mode: "CC" };
const payload = (t = tx) => ({ status: 1, transaction_details: { [row.txnid]: t } });
describe("authoritative PayU verification", () => {
  test("order diagnostics report exact mismatched fields without accepting changed blank email or donor name", () => {
    expect(callbackOrderMismatches({ ...callback, email: "", firstname: "Changed" }, row, "TEST_KEY")).toEqual(["firstname", "email"]);
    expect(matchesCallbackOrder({ ...callback, email: "payer@example.com" }, { ...row, donor_email: "" }, "TEST_KEY")).toBe(false);
  });
  test("mode-specific endpoints and documented command hash", () => {
    expect(PAYU_TEST_VERIFY_ENDPOINT).toBe("https://test.payu.in/merchant/postservice?form=2");
    expect(PAYU_LIVE_VERIFY_ENDPOINT).toBe("https://info.payu.in/merchant/postservice.php?form=2");
    expect(getPayuVerificationEndpoint("test")).toBe(PAYU_TEST_VERIFY_ENDPOINT);
    expect(getPayuVerificationEndpoint("live")).toBe(PAYU_LIVE_VERIFY_ENDPOINT);
    expect(verifyPaymentHashString("K", "T", "S")).toBe("K|verify_payment|T|S");
  });
  test("signed callback must match merchant key, mode, order, donor and purpose", () => {
    expect(matchesCallbackOrder(callback, row, "TEST_KEY")).toBe(true);
    for (const key of ["key", "txnid", "amount", "productinfo", "firstname", "email", "udf1", "udf2"]) expect(matchesCallbackOrder({ ...callback, [key]: "wrong" }, row, "TEST_KEY")).toBe(false);
    const liveRow = { ...row, mode: "live" };
    expect(matchesCallbackOrder({ ...callback, key: "LIVE_KEY" }, liveRow, "LIVE_KEY")).toBe(true);
    expect(matchesCallbackOrder(callback, liveRow, "LIVE_KEY")).toBe(false);
    expect(matchesCallbackOrder(callback, { ...row, mode: "unknown" }, "TEST_KEY")).toBe(false);
  });
  test("only matching captured server response establishes success in either mode", () => {
    expect(verifiedPayuPayment(payload(), row, "123")).toEqual({ id: "123", mode: "CC" });
    expect(verifiedPayuPayment(payload(), { ...row, mode: "live" }, "123")).toEqual({ id: "123", mode: "CC" });
    for (const change of [{ txnid: "other" }, { transaction_amount: "11.00" }, { firstname: "other" }, { productinfo: "other" }, { email: "other@example.com" }, { udf1: "Boys Hostel" }, { udf2: "unexpected" }, { udf3: "unexpected" }, { udf4: "unexpected" }, { udf5: "unexpected" }, { mihpayid: "Not Found" }, { status: "pending" }, { status: "failure" }, { unmappedstatus: "auth" }]) expect(verifiedPayuPayment(payload({ ...tx, ...change }), row, "123")).toBeNull();
    for (const body of [null, {}, { status: 0 }, { status: 1, transaction_details: {} }]) expect(verifiedPayuPayment(body, row, "123")).toBeNull();
    expect(verifiedPayuPayment(payload(), row, "wrong")).toBeNull();
    expect(verifiedPayuPayment(payload(), { ...row, mode: "unknown" }, "123")).toBeNull();
  });
  test("successful duplicate returns are not reprocessed; other statuses remain eligible", () => {
    expect(shouldProcessPayuReturn("success")).toBe(false);
    for (const status of ["initiated", "pending", "failure"]) expect(shouldProcessPayuReturn(status)).toBe(true);
  });
  test("documented transaction_amount is required; discounted amt and net debit never replace order amount", () => {
    expect(verifiedPayuPayment(payload({ ...tx, amt: "9.90", net_amount_debit: 9.90 }), row, "123")).toEqual({ id: "123", mode: "CC" });
    expect(verifiedPayuPayment(payload({ ...tx, transaction_amount: 10 }), row, "123")).toEqual({ id: "123", mode: "CC" });
    const { transaction_amount, ...withoutOrderAmount } = tx;
    expect(verifiedPayuPayment(payload({ ...withoutOrderAmount, amt: "10.00" }), row, "123")).toBeNull();
    for (const value of ["", null, "NaN", "10.001", -10, Infinity]) expect(verifiedPayuPayment(payload({ ...tx, transaction_amount: value, amt: "10.00" }), row, "123")).toBeNull();
    expect(verifiedPayuPayment(payload({ ...tx, transaction_amount: "11.00", amt: "10.00" }), row, "123")).toBeNull();
  });
  test("legacy categories are retained and match their original empty UDF", () => {
    const legacy = { ...row, category: "સામાન્ય શૈક્ષણિક સહયોગ" };
    expect(matchesCallbackOrder({ ...callback, udf1: "" }, legacy, "TEST_KEY")).toBe(true);
    expect(legacy.category).toBe("સામાન્ય શૈક્ષણિક સહયોગ");
  });
  test("payment date is taken only from a matching captured provider response", () => {
    expect(verifiedPayuPayment(payload({ ...tx, addedon: "2026-12-05 16:17:00" }), row, "123")?.paymentDate).toBe("2026-12-05");
    expect(verifiedPayuPayment(payload({ ...tx, addedon: "2026-12-05 16:17:00", status: "pending" }), row, "123")).toBeNull();
    expect(verifiedPayuPayment(payload(), row, "123")?.paymentDate).toBeUndefined();
  });
});