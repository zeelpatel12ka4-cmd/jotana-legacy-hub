import { describe, expect, test } from "bun:test";
import { requestHashString, responseHashString, safeEqualHex, newTxnId } from "./payu-hash";

const f = { key: "K", txnid: "T", amount: "10.00", productinfo: "P", firstname: "F", email: "e@x.in" };
describe("PayU hash sequences (docs.payu.in)", () => {
  test("request: key|txnid|amount|productinfo|firstname|email|udf1-5||||||SALT", () => {
    expect(requestHashString(f, "S")).toBe("K|T|10.00|P|F|e@x.in||||||||||||S");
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
});
