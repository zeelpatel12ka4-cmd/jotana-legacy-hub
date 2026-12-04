import { getPayuVerificationEndpoint, verifyPaymentHashString } from "./payu-verification";
import { sha512Hex } from "./payu-hash";

type Fetcher = (input: string, init: RequestInit) => Promise<Response>;

// Cloudflare Workers reject `fetch` invoked as a method of another object ("Illegal invocation").
// Always call the platform fetch through this wrapper so its receiver is the global scope.
export const platformFetch: Fetcher = (input, init) => globalThis.fetch(input, init);

export type PayuVerificationResult = { ok: true; payload: unknown } | { ok: false; http: number };

// Single shared verify_payment request for webhook, browser return and admin recheck.
// The hash, key and provider body are never logged or returned to callers other than the parsed payload.
export async function requestPayuVerification(params: {
  mode: "test" | "live"; key: string; salt: string; txnid: string; fetcher?: Fetcher | undefined;
}): Promise<PayuVerificationResult> {
  const send = params.fetcher ?? platformFetch;
  const hash = await sha512Hex(verifyPaymentHashString(params.key, params.txnid, params.salt));
  const response = await send(getPayuVerificationEndpoint(params.mode), {
    method: "POST", redirect: "manual",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ key: params.key, command: "verify_payment", var1: params.txnid, hash }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) return { ok: false, http: response.status };
  return { ok: true, payload: await response.json().catch(() => null) };
}

// Privacy-safe error description: name plus a short message with hashes, emails, long numbers and URLs removed.
export function safeErrorDetail(error: unknown): { name: string; message: string } {
  if (!(error instanceof Error)) return { name: "unknown", message: "" };
  const message = String(error.message ?? "")
    .replace(/https?:\/\/\S+/gi, "[url]")
    .replace(/[^\s@]+@[^\s@]+/g, "[email]")
    .replace(/[0-9a-f]{16,}/gi, "[hex]")
    .replace(/\d{6,}/g, "[num]")
    .slice(0, 160);
  return { name: error.name.slice(0, 40), message };
}
