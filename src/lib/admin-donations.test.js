import { describe, expect, test } from "bun:test";
import { assertAdmin, followUpUpdateInput, summarizeInterests, summarizeOnline } from "./admin-donations";

const id = "00000000-0000-4000-8000-000000000001";
describe("admin donation rules", () => {
  test("non-admin and unknown role results are denied", () => {
    for (const v of [false, null, undefined, "true", 1]) expect(() => assertAdmin(v)).toThrow("Forbidden");
    expect(() => assertAdmin(true)).not.toThrow();
  });
  test("received total counts only verified live successes", () => {
    const s = summarizeOnline([
      { status: "success", mode: "live", amount: "500", verified_at: "2026-11-14T10:00:00Z" }, { status: "pending", mode: "live", amount: 900 },
      { status: "failure", mode: "live", amount: 700 }, { status: "initiated", mode: "live", amount: 300 },
      { status: "success", mode: "test", amount: 1000, verified_at: "2026-11-14T10:00:00Z" },
      { status: "success", mode: "live", amount: 2000, verified_at: null },
      { status: "success", mode: "unknown", amount: 3000, verified_at: "2026-11-14T10:00:00Z" },
    ]);
    expect(s).toEqual({ receivedTotal: 500, receivedCount: 1, testSuccessTotal: 1000, testSuccessCount: 1 });
  });
  test("offline interests are summarised only as expected, never received", () => {
    const s = summarizeInterests([{ expected_amount: "5000" }, { expected_amount: 2000 }]);
    expect(s).toEqual({ expectedTotal: 7000, count: 2 });
    expect("receivedTotal" in s).toBe(false);
  });
  test("follow-up status only new/contacted/closed", () => {
    for (const st of ["new", "contacted", "closed"]) expect(followUpUpdateInput.safeParse({ id, status: st }).success).toBe(true);
    for (const st of ["received", "paid", ""]) expect(followUpUpdateInput.safeParse({ id, status: st }).success).toBe(false);
    expect(followUpUpdateInput.safeParse({ id: "x", status: "new" }).success).toBe(false);
  });
});

import { recordCollectionInput, summarizeCollections, collectionActionInput } from "./admin-donations";
describe("offline collections", () => {
  test("only verified collections count; outstanding floors at zero and excess is shown", () => {
    const rows = [{ interest_id: id, amount: "400", status: "verified" }, { interest_id: id, amount: 300, status: "verified" },
      { interest_id: id, amount: 200, status: "pending" }, { interest_id: id, amount: 900, status: "reversed" }];
    expect(summarizeCollections(1000, rows)).toEqual({ expected: 1000, received: 700, pending: 200, outstanding: 300, excess: 0 });
    expect(summarizeCollections(500, rows)).toEqual({ expected: 500, received: 700, pending: 200, outstanding: 0, excess: 200 });
  });
  test("collection amount must be positive and date not in future", () => {
    const base = { interestId: id, amount: 100, collectedOn: "2026-01-05", mode: "cash" };
    expect(recordCollectionInput.safeParse(base).success).toBe(true);
    for (const amount of [0, -5, 1.234]) expect(recordCollectionInput.safeParse({ ...base, amount }).success).toBe(false);
    expect(recordCollectionInput.safeParse({ ...base, collectedOn: "2999-01-01" }).success).toBe(false);
    expect(recordCollectionInput.safeParse({ ...base, mode: "upi" }).success).toBe(false);
  });
  test("reversal requires a reason", () => {
    expect(collectionActionInput.safeParse({ id, action: "reverse", reason: "" }).success).toBe(false);
    expect(collectionActionInput.safeParse({ id, action: "verify" }).success).toBe(true);
  });
});

import { isOfflineAdminRecord } from "./admin-donations";
test("offline admin receipts are offline; PayU UPI stays online", () => {
  expect(isOfflineAdminRecord({ verification_source: "offline_admin" })).toBe(true);
  expect(isOfflineAdminRecord({ verification_source: "verify_payment", payu_payment_mode: "UPI" })).toBe(false);
  expect(isOfflineAdminRecord({ verification_source: "manual_admin" })).toBe(false);
});
