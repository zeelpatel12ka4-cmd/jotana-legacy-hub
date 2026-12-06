// PayU payment webhook IPs, checked against the official list on 2026-12-06:
// https://docs.payu.in/docs/webhook-events-and-sample-payloads (not the separate Payouts product list).
export const PAYU_WEBHOOK_SOURCE_IPS = {
  live: ["3.7.89.1", "3.7.89.2", "3.7.89.3", "52.140.8.88", "52.140.8.89", "52.140.8.64"],
  test: ["180.179.174.1", "3.6.73.183", "3.6.83.44"],
} as const;

export type IpPolicy = "enforce" | "observe";

// Strict dotted-quad IPv4: four 0-255 octets, no leading zeros, nothing else (IPv6 and ports are rejected).
export function parseIpv4(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const parts = value.trim().split(".");
  if (parts.length !== 4) return null;
  for (const p of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(p) || Number(p) > 255) return null;
  }
  return parts.join(".");
}

// Only the edge-injected CF-Connecting-IP header is consulted. X-Forwarded-For / X-Real-IP are
// client-controllable and deliberately ignored.
export function webhookSourceIp(request: Request): string | null {
  return parseIpv4(request.headers.get("cf-connecting-ip"));
}

export type IpDecision = { allowed: boolean; reason: "allowlisted" | "missing_or_invalid_ip" | "not_allowlisted_for_mode" };

export function checkWebhookSourceIp(ip: string | null, mode: "test" | "live" | "any"): IpDecision {
  if (!ip) return { allowed: false, reason: "missing_or_invalid_ip" };
  const list: readonly string[] = mode === "any"
    ? [...PAYU_WEBHOOK_SOURCE_IPS.live, ...PAYU_WEBHOOK_SOURCE_IPS.test]
    : PAYU_WEBHOOK_SOURCE_IPS[mode];
  return list.includes(ip) ? { allowed: true, reason: "allowlisted" } : { allowed: false, reason: "not_allowlisted_for_mode" };
}

// Enforcement is opt-in (PAYU_WEBHOOK_IP_ALLOWLIST=enforce) until the published site has shown that
// PayU deliveries arrive with their published IPs in CF-Connecting-IP; otherwise decisions are only logged.
export const resolveIpPolicy = (value: string | undefined): IpPolicy => value === "enforce" ? "enforce" : "observe";
