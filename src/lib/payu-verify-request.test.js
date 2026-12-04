import { describe, expect, test } from "bun:test";
import { requestPayuVerification, safeErrorDetail } from "./payu-verify-request";

// Synthetic only: no credentials, database or PayU network.
const base = { mode: "live", key: "SYNTHETIC_KEY", salt: "SYNTHETIC_SALT", txnid: "SJKM000000000000000000000001" };

// Mimics Cloudflare Workers: fetch throws "Illegal invocation" when called as a method of another object.
function workerLikeFetch(calls) {
  return function (url, init) {
    if (this !== undefined && this !== globalThis) throw new TypeError("Illegal invocation: function called with incorrect `this` reference.");
    calls.push({ url, init });
    return Promise.resolve(Response.json({ status: 1 }));
  };
}

describe("shared PayU verify_payment request", () => {
  test("never invokes the fetcher as a method of a dependency object", async () => {
    const calls = [];
    const deps = { fetch: workerLikeFetch(calls) };
    const result = await requestPayuVerification({ ...base, fetcher: deps.fetch });
    expect(result).toEqual({ ok: true, payload: { status: 1 } });
    expect(calls.length).toBe(1);
  });

  test("serializes the documented form-encoded LIVE request with SHA-512 hash and no redirect follow", async () => {
    const calls = [];
    await requestPayuVerification({ ...base, fetcher: workerLikeFetch(calls) });
    const { url, init } = calls[0];
    expect(url).toBe("https://info.payu.in/merchant/postservice.php?form=2");
    expect(init.method).toBe("POST");
    expect(init.redirect).toBe("manual");
    expect(init.headers["Content-Type"]).toBe("application/x-www-form-urlencoded");
    expect(init.body.get("command")).toBe("verify_payment");
    expect(init.body.get("var1")).toBe(base.txnid);
    expect(init.body.get("key")).toBe(base.key);
    expect(init.body.get("hash")).toMatch(/^[0-9a-f]{128}$/);
    const expected = new Bun.CryptoHasher("sha512").update(`${base.key}|verify_payment|${base.txnid}|${base.salt}`).digest("hex");
    expect(init.body.get("hash")).toBe(expected);
  });

  test("non-2xx and redirects are reported as provider HTTP failures, invalid JSON as null payload", async () => {
    expect(await requestPayuVerification({ ...base, fetcher: async () => new Response("", { status: 302 }) })).toEqual({ ok: false, http: 302 });
    expect(await requestPayuVerification({ ...base, fetcher: async () => new Response("<html>", { status: 200 }) })).toEqual({ ok: true, payload: null });
  });

  test("error details are sanitized", () => {
    const d = safeErrorDetail(new TypeError(`bad https://info.payu.in/x?key=abc a@b.com ${"f".repeat(128)} 32161565018`));
    expect(d.name).toBe("TypeError");
    expect(d.message).not.toContain("payu.in");
    expect(d.message).not.toContain("a@b.com");
    expect(d.message).not.toContain("ffffffffffffffff");
    expect(d.message).not.toContain("32161565018");
  });
});
