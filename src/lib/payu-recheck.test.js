import { describe, expect, test } from "bun:test";
import { recheckPendingLivePayment } from "./payu-recheck.server";
import { canRecheckPayu } from "./payu-verification";

// Synthetic dependencies only: never uses the database, actual credentials or PayU network.
const row = { txnid: "SJKM000000000000000000000001", amount: 100, donor_name: "Synthetic Donor", donor_email: "synthetic@example.com", category: "General Donation", mode: "live", status: "pending", payu_mihpayid: "123" };
const tx = { txnid: row.txnid, transaction_amount: "100.00", amt: "99.00", productinfo: "SJKM Donation", firstname: row.donor_name, udf1: row.category, mihpayid: "123", status: "success", unmappedstatus: "captured", mode: "UPI" };
function setup(change = {}) {
  const calls = [];
  const deps = {
    key: "SYNTHETIC_KEY", salt: "SYNTHETIC_SALT",
    fetch: async (url, options) => { calls.push(["fetch", url, options.body.get("var1"), options.redirect]); return Response.json({ status: 1, transaction_details: { [row.txnid]: { ...tx, ...change } } }); },
    save: async verified => { calls.push(["save", verified]); return true; },
    receipt: async () => { calls.push(["receipt"]); return "SJKM-R-SYNTHETIC"; },
  };
  return { calls, deps };
}
describe("admin pending LIVE reconciliation", () => {
  test("₹100 captured payment matches stored PayU ID and saves before idempotent receipt", async () => {
    const { calls, deps } = setup();
    expect((await recheckPendingLivePayment(row, deps)).verified).toBe(true);
    expect(calls).toEqual([["fetch", "https://info.payu.in/merchant/postservice.php?form=2", row.txnid, "manual"], ["save", { id: "123", mode: "UPI" }], ["receipt"]]);
  });
  test("only pending LIVE is eligible; TEST, failures and success cannot be rechecked or downgraded", async () => {
    expect(canRecheckPayu(row)).toBe(true);
    for (const change of [{ mode: "test" }, { mode: "unknown" }, { status: "success" }, { status: "failure" }, { status: "initiated" }]) {
      const { calls, deps } = setup();
      expect(canRecheckPayu({ ...row, ...change })).toBe(false);
      expect((await recheckPendingLivePayment({ ...row, ...change }, deps)).verified).toBe(false);
      expect(calls).toEqual([]);
    }
  });
  test("mismatched order, ₹ amount, PayU ID, donor, purpose or uncaptured status never writes or issues receipt", async () => {
    for (const change of [{ txnid: "other" }, { transaction_amount: "101.00" }, { mihpayid: "999" }, { firstname: "other" }, { productinfo: "other" }, { email: "other@example.com" }, { udf1: "Boys Hostel" }, { status: "pending" }, { status: "failure" }, { unmappedstatus: "auth" }]) {
      const { calls, deps } = setup(change);
      const result = await recheckPendingLivePayment(row, deps);
      expect(result.verified).toBe(false); expect(calls.map(c => c[0])).toEqual(["fetch"]);
      expect(result.message).not.toContain("SYNTHETIC"); expect(result.message).not.toContain(row.donor_email);
    }
  });
  test("missing stored PayU ID or credentials fails without contacting PayU", async () => {
    for (const id of [null, "Not Found", ""]) {
      const { calls, deps } = setup();
      expect((await recheckPendingLivePayment({ ...row, payu_mihpayid: id }, deps)).verified).toBe(false); expect(calls).toEqual([]);
    }
    for (const name of ["key", "salt"]) {
      const { calls, deps } = setup(); deps[name] = undefined;
      expect((await recheckPendingLivePayment(row, deps)).verified).toBe(false); expect(calls).toEqual([]);
    }
  });
  test("provider HTTP, malformed JSON, not found and network errors never write", async () => {
    for (const fetch of [async () => new Response("unavailable", { status: 503 }), async () => new Response("invalid"), async () => Response.json({ status: 0 }), async () => { throw new Error("SYNTHETIC_PRIVATE_PAYLOAD"); }]) {
      const { calls, deps } = setup(); deps.fetch = fetch;
      const result = await recheckPendingLivePayment(row, deps);
      expect(result.verified).toBe(false); expect(result.message).not.toContain("SYNTHETIC"); expect(calls).toEqual([]);
    }
  });
  test("concurrent record change or save failure prevents receipt issuance", async () => {
    for (const save of [async () => false, async () => { throw new Error("synthetic save failure"); }]) {
      const { calls, deps } = setup(); deps.save = save;
      expect((await recheckPendingLivePayment(row, deps)).verified).toBe(false);
      expect(calls.map(c => c[0])).toEqual(["fetch"]);
    }
  });
  test("receipt outage does not undo authoritative verification", async () => {
    const { deps } = setup(); deps.receipt = async () => null;
    const result = await recheckPendingLivePayment(row, deps);
    expect(result.verified).toBe(true); expect(result.message).toContain("Receipt issuance is unavailable");
  });
});