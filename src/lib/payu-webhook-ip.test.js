import { describe, expect, test } from "bun:test";
import { checkWebhookSourceIp, parseIpv4, resolveIpPolicy, webhookSourceIp } from "./payu-webhook-ip";
import { handlePayuWebhook } from "./payu-webhook.server";

const LIVE = ["3.7.89.1", "3.7.89.2", "3.7.89.3", "52.140.8.88", "52.140.8.89", "52.140.8.64"];
const TEST = ["180.179.174.1", "3.6.73.183", "3.6.83.44"];

describe("IPv4 parsing", () => {
  test("accepts strict dotted quads", () => {
    expect(parseIpv4("3.7.89.1")).toBe("3.7.89.1");
    expect(parseIpv4(" 52.140.8.64 ")).toBe("52.140.8.64");
    expect(parseIpv4("0.0.0.0")).toBe("0.0.0.0");
  });
  test("rejects malformed, padded, out-of-range, IPv6, ports and lists", () => {
    for (const bad of ["", "3.7.89", "3.7.89.1.5", "3.7.89.256", "03.7.89.1", "3.7.89.01", "3.7.89.1:443", "::ffff:3.7.89.1", "2001:db8::1", "3.7.89.1, 1.2.3.4", "a.b.c.d", null, undefined])
      expect(parseIpv4(bad)).toBeNull();
  });
});

describe("environment-specific allowlist", () => {
  test("LIVE accepts every production IP", () => { for (const ip of LIVE) expect(checkWebhookSourceIp(ip, "live").allowed).toBe(true); });
  test("LIVE denies every test IP", () => { for (const ip of TEST) expect(checkWebhookSourceIp(ip, "live")).toEqual({ allowed: false, reason: "not_allowlisted_for_mode" }); });
  test("TEST accepts every test IP and denies production IPs", () => {
    for (const ip of TEST) expect(checkWebhookSourceIp(ip, "test").allowed).toBe(true);
    for (const ip of LIVE) expect(checkWebhookSourceIp(ip, "test").allowed).toBe(false);
  });
  test("unknown or missing IP is denied", () => {
    expect(checkWebhookSourceIp("8.8.8.8", "live").allowed).toBe(false);
    expect(checkWebhookSourceIp(null, "live")).toEqual({ allowed: false, reason: "missing_or_invalid_ip" });
    expect(checkWebhookSourceIp(null, "any").allowed).toBe(false);
  });
  test("only CF-Connecting-IP is trusted; X-Forwarded-For is ignored", () => {
    expect(webhookSourceIp(new Request("https://x/", { headers: { "x-forwarded-for": "3.7.89.1", "x-real-ip": "3.7.89.1" } }))).toBeNull();
    expect(webhookSourceIp(new Request("https://x/", { headers: { "cf-connecting-ip": "3.7.89.1", "x-forwarded-for": "8.8.8.8" } }))).toBe("3.7.89.1");
  });
  test("enforcement is opt-in", () => {
    expect(resolveIpPolicy(undefined)).toBe("observe");
    expect(resolveIpPolicy("ENFORCE")).toBe("observe");
    expect(resolveIpPolicy("enforce")).toBe("enforce");
  });
});

describe("webhook source-IP gate", () => {
  const row = { txnid: "SJKM000000000000000000000001", amount: 1, donor_name: "D", donor_email: "", category: "General Donation", mode: "live", status: "pending", verified_at: null };
  const deps = (policy, logs, loads) => ({
    ipPolicy: policy, log: e => logs.push(e),
    load: async () => { loads.push(1); return row; },
    credentials: () => ({ key: "K", salt: "S" }),
    fetch: async () => { throw new Error("not reached"); }, save: async () => {}, receipt: async () => null,
  });
  const req = (ip) => new Request("https://sjkmjotana.org/api/public/payu/webhook", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", ...(ip ? { "cf-connecting-ip": ip } : {}) }, body: "txnid=x" });

  test("enforce: missing IP is rejected with 403 before parsing or any lookup; address never logged", async () => {
    const logs = [], loads = [];
    const r = await handlePayuWebhook(req(null), deps("enforce", logs, loads));
    expect(r.status).toBe(403); expect(loads.length).toBe(0);
    expect(logs).toContainEqual(expect.objectContaining({ stage: "source_ip", category: "missing_or_invalid_ip" }));
  });
  test("enforce: unknown IP is rejected and not logged", async () => {
    const logs = [], loads = [];
    const r = await handlePayuWebhook(req("8.8.8.8"), deps("enforce", logs, loads));
    expect(r.status).toBe(403); expect(JSON.stringify(logs)).not.toContain("8.8.8.8");
  });
  test("enforce: production IP passes the gate (then normal validation applies)", async () => {
    const logs = [], loads = [];
    const r = await handlePayuWebhook(req("3.7.89.1"), deps("enforce", logs, loads));
    expect(r.status).toBe(400); // malformed synthetic body, rejected by existing validation
    expect(logs.some(e => e.stage === "source_ip" && e.category !== "source_ip_denied" && e.category !== "allowlisted")).toBe(false);
  });
  test("observe: unknown IP is logged but not blocked", async () => {
    const logs = [], loads = [];
    const r = await handlePayuWebhook(req("8.8.8.8"), deps("observe", logs, loads));
    expect(r.status).toBe(400);
    expect(logs).toContainEqual(expect.objectContaining({ stage: "source_ip", category: "not_allowlisted_for_mode", policy: "observe" }));
  });
});
