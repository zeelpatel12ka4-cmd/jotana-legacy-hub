export const RECEIPT_ACCESS_SECONDS = 7 * 24 * 60 * 60;
export const validReceiptTxn = (txnid: string) => /^SJKM[0-9a-f]{24}$/.test(txnid);
const encoder = new TextEncoder();
const message = (txnid: string, expires: number) => encoder.encode(`sjkm:donor-receipt:v1:${txnid}:${expires}`);
async function signingKey(secret: string) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
export async function createReceiptAccess(txnid: string, secret: string, now = Date.now()) {
  if (!validReceiptTxn(txnid) || !secret) throw new Error("Receipt access unavailable");
  const expires = Math.floor(now / 1000) + RECEIPT_ACCESS_SECONDS;
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", await signingKey(secret), message(txnid, expires)));
  return `${expires}.${Array.from(signature, b => b.toString(16).padStart(2, "0")).join("")}`;
}
export async function verifyReceiptAccess(txnid: string, token: string | undefined, secret: string | undefined, now = Date.now()) {
  if (!validReceiptTxn(txnid) || !secret || !token || !/^\d{10}\.[0-9a-f]{64}$/.test(token)) return false;
  const [expiry, hex] = token.split(".");
  const expires = Number(expiry);
  if (!hex || expires <= Math.floor(now / 1000) || expires > Math.floor(now / 1000) + RECEIPT_ACCESS_SECONDS) return false;
  const signature = Uint8Array.from(hex.match(/../g) ?? [], b => parseInt(b, 16));
  return crypto.subtle.verify("HMAC", await signingKey(secret), signature, message(txnid, expires));
}