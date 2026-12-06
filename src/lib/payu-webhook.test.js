import { describe, expect, test } from "bun:test";
import { handlePayuWebhook } from "./payu-webhook.server";
import { responseHashString, sha512Hex } from "./payu-hash";

// Entirely synthetic dependencies: no credentials, database writes or PayU network requests.
const order = { txnid: "SJKM000000000000000000000001", amount: 100, donor_name: "Synthetic Donor", donor_email: "synthetic@example.com", category: "General Donation", mode: "test", status: "pending", verified_at: null };
const event = { key: "SYNTHETIC_KEY", txnid: order.txnid, amount: "100.00", productinfo: "SJKM Donation", firstname: order.donor_name, email: order.donor_email, udf1: order.category, status: "success", mihpayid: "123" };
const transaction = { txnid: order.txnid, transaction_amount: "100.00", productinfo: event.productinfo, firstname: order.donor_name, email: order.donor_email, udf1: order.category, mihpayid: "123", status: "success", unmappedstatus: "captured", mode: "CC" };

async function request(change = {}, url = "https://sjkmjotana.org/api/public/payu/webhook") {
  const fields = { ...event, ...change };
  const hash = await sha512Hex(responseHashString({ ...fields, additional_charges: fields.additional_charges ?? fields.additionalCharges }, "SYNTHETIC_SALT"));
  return new Request(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ ...fields, hash }) });
}
function dependencies(row = order, tx = transaction) {
  const calls = { fetch: [], save: [], guards: [], receipt: [], modes: [] };
  const deps = {
    load: async () => row,
    credentials: mode => { calls.modes.push(mode); return { key: "SYNTHETIC_KEY", salt: "SYNTHETIC_SALT" }; },
    fetch: async (url, options) => {
      calls.fetch.push({ url, options });
      return Response.json({ status: 1, transaction_details: { [order.txnid]: tx } });
    },
    save: async (...args) => { calls.save.push(args.slice(0, 4)); calls.guards.push(args[4]); return true; },
    receipt: async txnid => { calls.receipt.push(txnid); return "SYNTHETIC-R-1"; },
    log: entry => { (calls.log ??= []).push(entry); },
  };
  return { deps, calls };
}

describe("secure PayU server-to-server webhook", () => {
  test("only matching captured verification marks success and then issues the existing receipt", async () => {
    const { deps, calls } = dependencies();
    expect((await handlePayuWebhook(await request(), deps)).status).toBe(200);
    expect(calls.save).toEqual([[order.txnid, { id: "123", mode: "CC" }, "success", "verify_payment"]]);
    expect(calls.receipt).toEqual([order.txnid]);
    expect(calls.fetch[0].url).toBe("https://test.payu.in/merchant/postservice?form=2");
    expect(calls.fetch[0].options.redirect).toBe("manual");
    expect(calls.fetch[0].options.body.get("command")).toBe("verify_payment");
    expect(calls.fetch[0].options.body.get("var1")).toBe(order.txnid);
  });
  test("missing/invalid signatures never trigger verification or writes", async () => {
    for (const hash of ["", "0".repeat(128)]) {
      const signed = await request(); const params = new URLSearchParams(await signed.text()); params.set("hash", hash);
      const { deps, calls } = dependencies();
      const response = await handlePayuWebhook(new Request(signed.url, { method: "POST", headers: signed.headers, body: params }), deps);
      expect([400, 401]).toContain(response.status);
      expect(calls.fetch.length).toBe(0); expect(calls.save.length).toBe(0); expect(calls.receipt.length).toBe(0);
    }
  });
  test("even signed mismatched order, amount, merchant or purpose is rejected", async () => {
    for (const change of [{ txnid: "SJKM000000000000000000000002" }, { amount: "101.00" }, { key: "OTHER" }, { udf1: "Boys Hostel" }]) {
      const { deps, calls } = dependencies();
      expect((await handlePayuWebhook(await request(change), deps)).status).toBe(401);
      expect(calls.fetch.length).toBe(0); expect(calls.save.length).toBe(0);
    }
  });
  test("both supported additional-charge field spellings use the existing prefixed hash", async () => {
    for (const name of ["additional_charges", "additionalCharges"]) {
      const { deps } = dependencies();
      expect((await handlePayuWebhook(await request({ [name]: "2.00" }), deps)).status).toBe(200);
    }
    const { deps, calls } = dependencies();
    expect((await handlePayuWebhook(await request({ additional_charges: "2.00", additionalCharges: "3.00" }), deps)).status).toBe(400);
    expect(calls.fetch.length).toBe(0);
  });
  test("stored LIVE mode uses LIVE verification and is blocked on an unapproved host", async () => {
    const { deps, calls } = dependencies({ ...order, mode: "live" });
    expect((await handlePayuWebhook(await request(), deps)).status).toBe(200);
    expect(calls.modes).toEqual(["live"]);
    expect(calls.fetch[0].url).toBe("https://info.payu.in/merchant/postservice.php?form=2");
    const blocked = dependencies({ ...order, mode: "live" });
    expect((await handlePayuWebhook(await request({}, "https://example.com/api/public/payu/webhook"), blocked.deps)).status).toBe(403);
    expect(blocked.calls.fetch.length).toBe(0);
  });
  test("failed, pending and unknown notifications cannot create receipts without captured verification", async () => {
    for (const status of ["failure", "pending", "unknown"]) {
      const { deps, calls } = dependencies(order, { ...transaction, status: "failure", unmappedstatus: "failed" });
      expect((await handlePayuWebhook(await request({ status }), deps)).status).toBe(200);
      expect(calls.save).toEqual([[order.txnid, null, status, null]]);
      expect(calls.receipt.length).toBe(0);
    }
  });
  test("out-of-order signed failure can reconcile to success only if PayU independently proves captured", async () => {
    const { deps, calls } = dependencies();
    expect((await handlePayuWebhook(await request({ status: "failure" }), deps)).status).toBe(200);
    expect(calls.save[0][1]).toEqual({ id: "123", mode: "CC" });
    expect(calls.receipt).toEqual([order.txnid]);
  });
  test("authorized-only, mismatched amount or PayU ID never succeeds", async () => {
    for (const change of [{ unmappedstatus: "auth" }, { transaction_amount: "101.00" }, { mihpayid: "999" }]) {
      const { deps, calls } = dependencies(order, { ...transaction, ...change });
      expect((await handlePayuWebhook(await request(), deps)).status).toBe(503);
      expect(calls.save[0][1]).toBeNull(); expect(calls.receipt.length).toBe(0);
    }
  });
  test("duplicates retry the same idempotent receipt, including after prior receipt failure", async () => {
    const { deps, calls } = dependencies({ ...order, status: "success", verified_at: "2026-12-03T00:00:00Z", payu_mihpayid: "123" });
    deps.receipt = async txnid => { calls.receipt.push(txnid); return calls.receipt.length === 1 ? null : "SYNTHETIC-R-1"; };
    expect((await handlePayuWebhook(await request(), deps)).status).toBe(503);
    expect((await handlePayuWebhook(await request(), deps)).status).toBe(200);
    expect(calls.receipt).toEqual([order.txnid, order.txnid]);
    expect(calls.save.length).toBe(0);
    expect(calls.fetch.length).toBe(0);
  });
  test("late failed notifications never downgrade an existing success", async () => {
    const { deps, calls } = dependencies({ ...order, status: "success", verified_at: "2026-12-03T00:00:00Z", payu_mihpayid: "123" }, { ...transaction, status: "failure", unmappedstatus: "failed" });
    expect((await handlePayuWebhook(await request({ status: "failure" }), deps)).status).toBe(200);
    expect(calls.save.length).toBe(0);
    expect(calls.receipt.length).toBe(0);
  });
  test("missing credentials and provider outages cannot change records", async () => {
    for (const fail of ["credentials", "fetch"]) {
      const { deps, calls } = dependencies();
      if (fail === "credentials") deps.credentials = () => ({ key: undefined, salt: undefined });
      else deps.fetch = async () => { throw new Error("Synthetic outage"); };
      expect((await handlePayuWebhook(await request(), deps)).status).toBe(503);
      expect(calls.save.length).toBe(0); expect(calls.receipt.length).toBe(0);
    }
  });
  test("duplicate parameters, oversized bodies and unsupported JSON fail closed", async () => {
    const signed = await request(); const body = await signed.text();
    for (const [payload, contentType, expected] of [[body + "&amount=1", "application/x-www-form-urlencoded", 400], ["x".repeat(32769), "application/x-www-form-urlencoded", 413], ["{}", "application/json", 415]]) {
      const { deps, calls } = dependencies();
      expect((await handlePayuWebhook(new Request(signed.url, { method: "POST", headers: { "Content-Type": contentType }, body: payload }), deps)).status).toBe(expected);
      expect(calls.fetch.length).toBe(0); expect(calls.save.length).toBe(0);
    }
  });

  test("sanitized LIVE UPI delivery fixture: unconfirmed capture answers 503 at once, PayU redelivery then verifies", async () => {
    const live = { ...order, txnid: "SJKMa345f8eb0b1fa64264298ab8", amount: 1, donor_name: "Fixture Donor", donor_email: "", mode: "live" };
    const upi = { key: "SYNTHETIC_KEY", txnid: live.txnid, amount: "1.00", productinfo: "SJKM Donation", firstname: live.donor_name, email: "", udf1: "General Donation", status: "success", unmappedstatus: "captured", mihpayid: "32146813420", mode: "UPI", bankcode: "UPI", PG_TYPE: "UPI-PG", bank_ref_num: "000000000000", field9: "Success|Completed Using Callback", addedon: "2026-12-03 20:05:40", payment_source: "payuPureS2S", net_amount_debit: "1", error: "E000", error_Message: "No Error", cardnum: "", card_type: "", issuing_bank: "", udf2: "", udf3: "", udf4: "", udf5: "" };
    const pending = { ...transaction, txnid: live.txnid, transaction_amount: "1.00", firstname: live.donor_name, email: undefined, mihpayid: "32146813420", unmappedstatus: "in progress", mode: "UPI" };
    const { deps, calls } = dependencies(live, pending);
    let n = 0;
    deps.fetch = async (url) => { calls.fetch.push({ url }); n++; return Response.json({ status: 1, transaction_details: { [live.txnid]: n === 1 ? pending : { ...pending, unmappedstatus: "captured" } } }); };
    const first = await handlePayuWebhook(await request(upi), deps);
    expect(first.status).toBe(503);
    expect(calls.fetch.length).toBe(1);
    expect(calls.receipt).toEqual([]);
    const second = await handlePayuWebhook(await request(upi), deps);
    expect(second.status).toBe(200);
    expect(calls.fetch.length).toBe(2);
    expect(calls.save.at(-1)).toEqual([live.txnid, { id: "32146813420", mode: "UPI" }, "success", "verify_payment"]);
    expect(calls.receipt).toEqual([live.txnid]);
    const logged = JSON.stringify(calls.log);
    for (const secret of ["SYNTHETIC_KEY", "SYNTHETIC_SALT", "Fixture Donor"]) expect(logged).not.toContain(secret);
    expect(calls.log.at(-1)).toMatchObject({ stage: "receipt", category: "verified", status: 200 });
  });

  test("provider HTTP 403 is queried once, logged safely, kept pending and answered promptly with 503", async () => {
    const { deps, calls } = dependencies();
    deps.fetch = async (url) => { calls.fetch.push({ url }); return new Response("blocked", { status: 403 }); };
    const started = performance.now();
    const response = await handlePayuWebhook(await request(), deps);
    expect(performance.now() - started).toBeLessThan(500);
    expect(response.status).toBe(503);
    expect(calls.fetch.length).toBe(1);
    expect(calls.save).toEqual([[order.txnid, null, "success", null]]);
    expect(calls.receipt).toEqual([]);
    expect(calls.log).toContainEqual(expect.objectContaining({ stage: "verify_payment", category: "provider_http", http: 403 }));
    expect(JSON.stringify(calls.log)).not.toContain("blocked");
  });

  test("webhook handler contains no deliberate sleep or multi-attempt loop", async () => {
    const source = await Bun.file(new URL("./payu-webhook.server.ts", import.meta.url)).text();
    expect(source).not.toMatch(/setTimeout|retryDelayMs|attempt\s*<=/);
  });
  test("enforced allowlist: LIVE order rejects a PayU TEST source IP after signature-independent load; TEST order accepts it", async () => {
    const withIp = async (ip, change) => { const r = await request(change); const h = new Headers(r.headers); h.set("cf-connecting-ip", ip); return new Request(r.url, { method: "POST", headers: h, body: await r.text() }); };
    const live = dependencies({ ...order, mode: "live" }); live.deps.ipPolicy = "enforce";
    const denied = await handlePayuWebhook(await withIp("3.6.73.183"), live.deps);
    expect(denied.status).toBe(403);
    expect(live.calls.log.at(-1)).toMatchObject({ stage: "source_ip", category: "source_ip_denied" });
    expect(live.calls.fetch.length).toBe(0); expect(live.calls.save.length).toBe(0); expect(live.calls.receipt.length).toBe(0);
    const test_ = dependencies(); test_.deps.ipPolicy = "enforce";
    expect((await handlePayuWebhook(await withIp("3.6.73.183"), test_.deps)).status).toBe(200);
  });
});

describe("signed captured webhook from PayU source (no outbound verify_payment)", () => {
  const live = { ...order, mode: "live", payu_mihpayid: null };
  const signed = async (change = {}, ip = "3.7.89.1") => {
    const r = await request({ unmappedstatus: "captured", mode: "UPI", ...change });
    const headers = new Headers(r.headers); if (ip) headers.set("CF-Connecting-IP", ip);
    return new Request(r.url, { method: "POST", headers, body: await r.text() });
  };
  test("valid hash + captured + PayU LIVE source records success, issues one receipt and returns 200 without verify_payment", async () => {
    const { deps, calls } = dependencies(live);
    deps.fetch = async () => { throw new Error("verify_payment must not be called"); };
    const res = await handlePayuWebhook(await signed(), deps);
    expect(res.status).toBe(200);
    expect(calls.save).toEqual([[order.txnid, { id: "123", mode: "UPI" }, "success", "webhook_signed_captured"]]);
    expect(calls.receipt).toEqual([order.txnid]);
  });
  test("repeated signed callback for an existing success reuses the receipt and writes nothing", async () => {
    const { deps, calls } = dependencies({ ...live, status: "success", verified_at: "2026-12-04T00:00:00Z", payu_mihpayid: "123" });
    for (let i = 0; i < 2; i++) expect((await handlePayuWebhook(await signed(), deps)).status).toBe(200);
    expect(calls.save.length).toBe(0); expect(calls.receipt).toEqual([order.txnid, order.txnid]);
    expect(calls.fetch.length).toBe(0);
  });
  test("only a trusted captured webhook supplies its provider payment date", async () => {
    const trusted = dependencies(live);
    expect((await handlePayuWebhook(await signed({ addedon: "2026-12-05 16:17:00" }), trusted.deps)).status).toBe(200);
    expect(trusted.calls.save[0][1].paymentDate).toBe("2026-12-05");
    const untrusted = dependencies(live);
    expect((await handlePayuWebhook(await signed({ addedon: "2026-12-05 16:17:00" }, "203.0.113.9"), untrusted.deps)).status).toBe(200);
    expect(untrusted.calls.save[0][1].paymentDate).toBeUndefined();
  });
  test("bad hash, wrong key, amount mismatch and unknown txn never record success", async () => {
    for (const [change, row] of [[{ hash: "a".repeat(128) }, live], [{ key: "OTHER_KEY" }, live], [{ amount: "101.00" }, live], [{}, null]]) {
      const { deps, calls } = dependencies(row);
      const r = await signed();
      const body = new URLSearchParams(await r.text()); for (const [k, v] of Object.entries(change)) body.set(k, v);
      const res = await handlePayuWebhook(new Request(r.url, { method: "POST", headers: r.headers, body }), deps);
      expect([400, 401]).toContain(res.status);
      expect(calls.save.length).toBe(0); expect(calls.receipt.length).toBe(0); expect(calls.fetch.length).toBe(0);
    }
  });
  test("missing captured, non-success status, non-PayU source or PayU-ID conflict fall back to verify_payment", async () => {
    for (const [change, ip, row] of [[{ unmappedstatus: "auth" }, "3.7.89.1", live], [{ unmappedstatus: undefined }, "3.7.89.1", live], [{}, "203.0.113.9", live], [{}, "", live], [{}, "3.7.89.1", { ...live, payu_mihpayid: "999" }], [{ status: "pending" }, "3.7.89.1", live]]) {
      const { deps, calls } = dependencies(row, { ...transaction, unmappedstatus: "in progress" });
      const c = { ...change }; if (c.unmappedstatus === undefined && "unmappedstatus" in change) { const r = await request(); const b = new URLSearchParams(await r.text()); const h = new Headers(r.headers); h.set("CF-Connecting-IP", ip); expect((await handlePayuWebhook(new Request(r.url, { method: "POST", headers: h, body: b }), deps)).status).toBe(503); }
      else await handlePayuWebhook(await signed(c, ip), deps);
      expect(calls.fetch.length).toBe(1);
      expect(calls.save[0][1]).toBeNull(); expect(calls.receipt.length).toBe(0);
    }
  });
  test("database write failure returns retryable 503 and no receipt; logs contain no donor data", async () => {
    const { deps, calls } = dependencies(live);
    deps.save = async () => { throw new Error("db down"); };
    expect((await handlePayuWebhook(await signed(), deps)).status).toBe(503);
    expect(calls.receipt.length).toBe(0);
    const logs = JSON.stringify(calls.log);
    for (const secret of [order.donor_name, order.donor_email, "SYNTHETIC_SALT", "SYNTHETIC_KEY"]) expect(logs).not.toContain(secret);
  });
  test("TEST IP on a LIVE order does not use the signed path", async () => {
    const { deps, calls } = dependencies(live, { ...transaction, unmappedstatus: "in progress" });
    await handlePayuWebhook(await signed({}, "180.179.174.1"), deps);
    expect(calls.fetch.length).toBe(1);
  });
  test("initiated + null provider ID is saved before receipt, with the loaded state as race guard", async () => {
    const row = { ...live, status: "initiated" };
    const { deps, calls } = dependencies(row);
    const sequence = [];
    const save = deps.save;
    deps.save = async (...args) => { sequence.push("save"); return save(...args); };
    deps.receipt = async () => { sequence.push("receipt"); return "SYNTHETIC-R-1"; };
    expect((await handlePayuWebhook(await signed(), deps)).status).toBe(200);
    expect(sequence).toEqual(["save", "receipt"]);
    expect(calls.guards).toEqual([row]);
    expect(calls.save[0][1]).toEqual({ id: "123", mode: "UPI" });
    expect(calls.fetch.length).toBe(0);
  });
  test("receipt failure preserves saved success; redelivery retries receipt without PayU even from unknown IP", async () => {
    let row = { ...live, status: "initiated" };
    const { deps, calls } = dependencies(row);
    deps.load = async () => row;
    deps.save = async (txnid, verified) => {
      calls.save.push([txnid, verified]);
      row = { ...row, status: "success", verified_at: "2026-12-06T00:00:00Z", payu_mihpayid: verified.id };
      return true;
    };
    deps.receipt = async txnid => { calls.receipt.push(txnid); return calls.receipt.length === 1 ? null : "SYNTHETIC-R-1"; };
    expect((await handlePayuWebhook(await signed(), deps)).status).toBe(503);
    expect(row.status).toBe("success");
    expect((await handlePayuWebhook(await signed({}, "203.0.113.9"), deps)).status).toBe(200);
    expect(calls.fetch.length).toBe(0);
    expect(calls.save.length).toBe(1);
    expect(calls.receipt).toEqual([order.txnid, order.txnid]);
  });
  test("concurrent state/provider ID change fails the guard and never issues a receipt", async () => {
    const { deps, calls } = dependencies(live);
    deps.save = async () => false;
    expect((await handlePayuWebhook(await signed(), deps)).status).toBe(503);
    expect(calls.fetch.length).toBe(0); expect(calls.receipt.length).toBe(0);
    expect(calls.log.at(-1).category).toBe("concurrent_state_change");
  });
  test("invalid numeric provider IDs cannot use signed capture", async () => {
    for (const mihpayid of ["0", "-1", "abc", "", "1.5"]) {
      const { deps, calls } = dependencies(live);
      expect((await handlePayuWebhook(await signed({ mihpayid }), deps)).status).toBe(400);
      expect(calls.save.length).toBe(0); expect(calls.fetch.length).toBe(0); expect(calls.receipt.length).toBe(0);
    }
  });
  test("unknown source in observe needs independent capture; enforce rejects without verification", async () => {
    for (const ipPolicy of ["observe", "enforce"]) {
      const { deps, calls } = dependencies(live);
      deps.ipPolicy = ipPolicy;
      deps.fetch = async () => { calls.fetch.push(1); return new Response(null, { status: 403 }); };
      expect((await handlePayuWebhook(await signed({}, "203.0.113.9"), deps)).status).toBe(ipPolicy === "enforce" ? 403 : 503);
      expect(calls.fetch.length).toBe(ipPolicy === "enforce" ? 0 : 1);
      expect(calls.save.every(c => c[1] === null)).toBe(true);
      expect(calls.receipt.length).toBe(0);
    }
  });
  test("valid signature but exact order mismatch logs only the failing field names", async () => {
    const { deps, calls } = dependencies(live);
    expect((await handlePayuWebhook(await signed({ email: "different@example.com" }), deps)).status).toBe(401);
    expect(calls.log).toContainEqual(expect.objectContaining({ stage: "signature", category: "accepted" }));
    expect(calls.log).toContainEqual(expect.objectContaining({ stage: "order_match", category: "mismatched_fields", fields: "email" }));
    expect(JSON.stringify(calls.log)).not.toContain("different@example.com");
    expect(calls.fetch.length).toBe(0); expect(calls.save.length).toBe(0);
  });
});
