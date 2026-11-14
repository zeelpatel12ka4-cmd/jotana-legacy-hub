import { describe, expect, test } from "bun:test";
import { donationInterestInput } from "./donation-interest";

const ok = { name: "Ramesh Patel", phone: "9081388831", category: "General Donation", amount: "5000", method: "cheque" };
const parse = (o) => donationInterestInput.safeParse({ ...ok, ...o }).success;

describe("offline donation interest", () => {
  test("name, mobile, category, amount and method are enough; email/city/message optional", () => { expect(parse({})).toBe(true); expect(parse({ email: "" })).toBe(true); });
  test("mobile must be 10 digits starting 6-9", () => { expect(parse({ phone: "5081388831" })).toBe(false); expect(parse({ phone: "908138883" })).toBe(false); });
  test("method is only cash or cheque", () => { expect(parse({ method: "cash" })).toBe(true); expect(parse({ method: "upi" })).toBe(false); expect(parse({ method: "" })).toBe(false); });
  test("amount must be whole rupees 1 to 1 crore", () => { for (const a of ["0", "-5", "10.5", "", "10000001"]) expect(parse({ amount: a })).toBe(false); expect(parse({ amount: "10000000" })).toBe(true); });
  test("invalid email rejected when given", () => expect(parse({ email: "bad" })).toBe(false));
  test("message capped at 500 chars", () => { expect(parse({ message: "a".repeat(500) })).toBe(true); expect(parse({ message: "a".repeat(501) })).toBe(false); });
  test("honeypot must be empty", () => expect(parse({ website: "spam" })).toBe(false));
  test("name required", () => expect(parse({ name: "" })).toBe(false));
});
