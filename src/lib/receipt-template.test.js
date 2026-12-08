import { describe, expect, test } from "bun:test";
import { masterReceiptFields, RECEIPT_PAGE } from "./receipt-template";

const receipt = { receipt_number: "SJKM-R-2026-000123", receipt_issued_at: "2026-12-05T02:56:00Z", donor_name: "TEST Donor", donor_phone: "9999900000", donor_email: "test@example.com", donor_address: "12 Test Road\nJotana, Gujarat 384421", amount: 11111, category: "General Donation", txnid: "SJKM0123456789abcdef01234567", payu_mihpayid: "32160000000", payu_payment_mode: "UPI", verified_at: "2026-12-04T13:00:00Z", mode: "live" };
const values = r => Object.fromEntries(masterReceiptFields(r).map(f => [f.key, f.value]));

describe("approved receipt data mapping", () => {
  test("preserves saved donor postal address and mobile", () => {
    expect(values(receipt).address).toBe("12 Test Road\nJotana, Gujarat 384421");
    expect(values(receipt).phone).toBe("9999900000");
  });
  test("historical missing address stays blank without breaking generation", () => {
    expect(values({ ...receipt, donor_address: null }).address).toBe("");
  });
  test("haste stays blank unless separately provided", () => {
    expect(values(receipt).haste).toBe("");
    expect(values({ ...receipt, received_via: "Configured representative" }).haste).toBe("Configured representative");
  });
  test("money donor is distinct from the person filling the form", () => {
    const f = values({ ...receipt, donor_name: "Form Filler", money_donor_name: "નાણાં આપનાર પટેલ" });
    expect(f.name).toBe("Form Filler");
    expect(f.haste).toBe("નાણાં આપનાર પટેલ");
  });
  test("maps issued date, receipt number, amount and Indian amount words", () => {
    const f = values(receipt);
    expect(f.issued).toBe("05/12/2026");
    expect(f.number).toBe("SJKM-R-2026-000123");
    expect(f.amount).toBe("11,111.00");
    expect(f.words).toBe("Rupees Eleven Thousand One Hundred Eleven Only");
    expect(f.purpose).toBe("General Donation");
  });
  test("never invents payment date from verification time", () => {
    expect(values(receipt).paid).toBe("");
    expect(values({ ...receipt, payment_date: "2026-12-04T12:59:00Z" }).paid).toBe("04/12/2026");
  });
  test("exports landscape A4 dimensions", () => {
    expect(RECEIPT_PAGE.widthMm).toBe(297);
    expect(RECEIPT_PAGE.heightMm).toBe(210);
  });
});describe("offline receipt payment detail", () => {
  test("shows offline method and cheque number instead of PayU", () => {
    const v = values({ ...receipt, payu_mihpayid: null, payu_payment_mode: null, offline_payment_method: "cheque", offline_payment_reference: "004512" });
    expect(v.payment).toBe("ચેક / Cheque · 004512");
  });
});
