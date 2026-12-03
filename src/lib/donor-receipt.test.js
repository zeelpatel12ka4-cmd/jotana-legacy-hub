import { describe, expect, test } from "bun:test";
import { canDownloadDonorReceipt } from "./receipt";
import { createReceiptAccess, verifyReceiptAccess, validReceiptTxn, RECEIPT_ACCESS_SECONDS } from "./receipt-access";

const txn = "SJKM0123456789abcdef01234567";
const other = "SJKMabcdef0123456789abcdef01";
const secret = "synthetic-unit-test-signing-value";
const now = 1796300000000;
describe("private donor receipt access", () => {
  test("only verified LIVE successes with ownership can download", () => {
    const row = { status: "success", verified_at: "2026-12-03T13:28:00Z", mode: "live" };
    expect(canDownloadDonorReceipt(row, true)).toBe(true);
    expect(canDownloadDonorReceipt(row, false)).toBe(false);
  });
  test("unverified successes cannot download", () => {
    expect(canDownloadDonorReceipt({ status: "success", verified_at: null, mode: "live" }, true)).toBe(false);
  });
  test("TEST never enables a real receipt", () => {
    expect(canDownloadDonorReceipt({ status: "success", verified_at: "2026-12-03", mode: "test" }, true)).toBe(false);
  });
  test("pending and failed payments never download", () => {
    for (const status of ["pending", "failure", "initiated"]) {
      expect(canDownloadDonorReceipt({ status, verified_at: "2026-12-03", mode: "live" }, true)).toBe(false);
    }
  });
  test("txnid alone cannot authorize a private receipt", async () => {
    expect(await verifyReceiptAccess(txn, undefined, secret, now)).toBe(false);
    expect(validReceiptTxn("SJKM123")).toBe(false);
  });
  test("proof is bound to exactly one transaction and signing key", async () => {
    const proof = await createReceiptAccess(txn, secret, now);
    expect(await verifyReceiptAccess(txn, proof, secret, now)).toBe(true);
    expect(await verifyReceiptAccess(other, proof, secret, now)).toBe(false);
    expect(await verifyReceiptAccess(txn, proof, "different-key", now)).toBe(false);
    expect(await verifyReceiptAccess(txn, `${proof.slice(0, -1)}${proof.endsWith("0") ? "1" : "0"}`, secret, now)).toBe(false);
  });
  test("proof expires after seven days and cannot extend its expiry", async () => {
    const proof = await createReceiptAccess(txn, secret, now);
    expect(RECEIPT_ACCESS_SECONDS).toBe(604800);
    expect(await verifyReceiptAccess(txn, proof, secret, now + 604800000)).toBe(false);
    const [expiry, hash] = proof.split(".");
    expect(await verifyReceiptAccess(txn, `${Number(expiry) + 100}.${hash}`, secret, now)).toBe(false);
    expect(await verifyReceiptAccess(txn, proof, undefined, now)).toBe(false);
  });
});