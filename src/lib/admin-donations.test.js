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
      { status: "success", mode: "live", amount: "500" }, { status: "pending", mode: "live", amount: 900 },
      { status: "failure", mode: "live", amount: 700 }, { status: "initiated", mode: "live", amount: 300 },
      { status: "success", mode: "test", amount: 1000 },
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
