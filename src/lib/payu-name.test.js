import { test, expect } from "bun:test";
import { payuName } from "./payu-name";
import { donationInput } from "./donation-input";
import { matchesCallbackOrder, verifiedPayuPayment } from "./payu-verification";
import { PAYU_PRODUCT_INFO } from "./payu-hash";

test("Gujarati names transliterate deterministically", () => {
  expect(payuName("ધવલ પટેલ")).toBe("Dhaval Patel");
  expect(payuName("રમેશ પટેલ")).toBe("Ramesh Patel");
  expect(payuName("જશુબેન પટેલ")).toBe("Jashuben Patel");
  expect(payuName("કૃષ્ણા")).toBe("Krishna");
  expect(payuName("સંજય")).toBe("Sanjay");
  expect(payuName("અંબાલાલ")).toBe("Ambalal");
  expect(payuName("હર્ષ")).toBe("Harsh");
  expect(payuName("નીતા શાહ")).toBe("Nita Shah");
  expect(payuName("ધવલ પટેલ".normalize("NFD"))).toBe("Dhaval Patel");
});
test("English names unchanged; unsafe results rejected", () => {
  expect(payuName("  Dhaval Patel ")).toBe("Dhaval Patel");
  expect(payuName("O’Brien")).toBe("O’Brien");
  expect(payuName("ૺૺ")).toBeNull();
  expect(donationInput.shape.name.safeParse("ૺૺ").success).toBe(false);
});
test("callback and verify matching use derived PayU name", () => {
  const row = { txnid: "SJKM" + "a".repeat(24), amount: 1, donor_name: "ધવલ પટેલ", donor_email: "", category: "", mode: "live" };
  const f = { key: "k", txnid: row.txnid, amount: "1.00", productinfo: PAYU_PRODUCT_INFO, firstname: "Dhaval Patel", email: "", udf1: "" };
  expect(matchesCallbackOrder(f, row, "k")).toBe(true);
  expect(matchesCallbackOrder({ ...f, firstname: "ધવલ પટેલ" }, row, "k")).toBe(false);
  const t = { txnid: row.txnid, transaction_amount: "1.00", productinfo: PAYU_PRODUCT_INFO, firstname: "Dhaval Patel", mihpayid: "123", status: "success", unmappedstatus: "captured" };
  expect(verifiedPayuPayment({ status: 1, transaction_details: { [row.txnid]: t } }, row, "123")).not.toBeNull();
  expect(verifiedPayuPayment({ status: 1, transaction_details: { [row.txnid]: { ...t, firstname: "Dhaval" } } }, row, "123")).toBeNull();
});
