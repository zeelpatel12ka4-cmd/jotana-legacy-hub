import { describe, expect, test } from "bun:test";
import { requestHashString, responseHashString, safeEqualHex, newTxnId, resolvePayuMode, getPayuPaymentEndpoint, PAYU_LIVE_ENDPOINT, PAYU_LIVE_ALLOWED_HOSTS, formatPayuAmount } from "./payu-hash";

const f = { key: "K", txnid: "T", amount: "10.00", productinfo: "P", firstname: "F", email: "e@x.in" };
describe("PayU hash sequences (docs.payu.in)", () => {
  test("request: key|txnid|amount|productinfo|firstname|email|udf1-5||||||SALT", () => {
    expect(requestHashString(f, "S")).toBe("K|T|10.00|P|F|e@x.in|||||||||||S");
  });
  test("reverse: SALT|status||||||udf5..udf1|email|firstname|productinfo|amount|txnid|key", () => {
    expect(responseHashString({ ...f, status: "success" }, "S")).toBe("S|success|||||||||||e@x.in|F|P|10.00|T|K");
  });
  test("reverse with additional_charges prefixes it", () => {
    expect(responseHashString({ ...f, status: "success", additional_charges: "5.00" }, "S")).toBe("5.00|S|success|||||||||||e@x.in|F|P|10.00|T|K");
  });
  test("hash compare and txn id format", () => {
    expect(safeEqualHex("abcd", "ABCD")).toBe(true);
    expect(safeEqualHex("abcd", "abce")).toBe(false);
    expect(newTxnId()).toMatch(/^SJKM[0-9a-f]{24}$/);
  });
  test("TEST remains the default and Live is restricted to approved HTTPS domains", () => {
    expect(resolvePayuMode(undefined, new URL("https://preview.example"))).toBe("test");
    expect(resolvePayuMode("live", new URL("https://sjkmjotana.org/donate"))).toBe("live");
    expect(resolvePayuMode("live", new URL("https://preview.example/donate"))).toBe("blocked");
    expect(resolvePayuMode("live", new URL("http://sjkmjotana.org/donate"))).toBe("blocked");
    expect(resolvePayuMode("unexpected", new URL("https://sjkmjotana.org/donate"))).toBe("blocked");
    expect(PAYU_LIVE_ALLOWED_HOSTS).toContain("sjkmjotana.org");
    expect(getPayuPaymentEndpoint("live")).toBe(PAYU_LIVE_ENDPOINT);
  });
  test("gateway checkout amount remains exactly the selected amount", () => {
    for (const amount of ["1", "10", "1234", "10000000"]) expect(formatPayuAmount(amount)).toBe(`${Number(amount)}.00`);
  });
});
