// PayU India Hosted Checkout hashing (docs.payu.in/docs/hashing-request-and-response).
// Pure helpers: callers pass key/salt from server-only code. Never import secrets here.

export const PAYU_TEST_ENDPOINT = "https://test.payu.in/_payment";
export const PAYU_LIVE_ENDPOINT = "https://secure.payu.in/_payment";
export const PAYU_LIVE_ALLOWED_HOSTS = ["sjkmjotana.org", "www.sjkmjotana.org", "amrutparv.sjkmjotana.org"] as const;
export const PAYU_PRODUCT_INFO = "SJKM Donation";

export type PayuMode = "test" | "live";
export type PayuModeSelection = PayuMode | "blocked";

// Missing configuration always remains TEST; Live requires an approved HTTPS host.
export function resolvePayuMode(configuredMode: string | undefined, requestUrl: URL): PayuModeSelection {
  if (configuredMode === undefined || configuredMode === "" || configuredMode === "test") return "test";
  if (configuredMode !== "live") return "blocked";
  const allowedHost = PAYU_LIVE_ALLOWED_HOSTS.some(host => host === requestUrl.hostname.toLowerCase());
  return requestUrl.protocol === "https:" && allowedHost ? "live" : "blocked";
}

export function getPayuPaymentEndpoint(mode: PayuMode) {
  return mode === "live" ? PAYU_LIVE_ENDPOINT : PAYU_TEST_ENDPOINT;
}

export function formatPayuAmount(amount: string) {
  return Number(amount).toFixed(2);
}

export async function sha512Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-512", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}

type HashFields = { key: string; txnid: string; amount: string; productinfo: string; firstname: string; email: string };
type Udf = { udf1?: string; udf2?: string; udf3?: string; udf4?: string; udf5?: string };

// sha512(key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT)
export function requestHashString(f: HashFields & Udf, salt: string) {
  return [f.key, f.txnid, f.amount, f.productinfo, f.firstname, f.email, f.udf1 ?? "", f.udf2 ?? "", f.udf3 ?? "", f.udf4 ?? "", f.udf5 ?? "", "", "", "", "", "", salt].join("|");
}

// sha512(SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key)
// With additional_charges: sha512(additional_charges|SALT|status|...)
export function responseHashString(f: HashFields & Udf & { status: string; additional_charges?: string | undefined }, salt: string) {
  const base = [salt, f.status, "", "", "", "", "", f.udf5 ?? "", f.udf4 ?? "", f.udf3 ?? "", f.udf2 ?? "", f.udf1 ?? "", f.email, f.firstname, f.productinfo, f.amount, f.txnid, f.key].join("|");
  return f.additional_charges ? `${f.additional_charges}|${base}` : base;
}

export function safeEqualHex(a: string, b: string) {
  const x = a.toLowerCase(), y = b.toLowerCase();
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

export function newTxnId() {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return "SJKM" + Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}

export const MAX_DONATION_RUPEES = 10_000_000;
