import { getCookie, setCookie } from "@tanstack/react-start/server";
import { createReceiptAccess, RECEIPT_ACCESS_SECONDS, verifyReceiptAccess } from "./receipt-access";
const cookieName = (txnid: string) => `__Host-sjkm-receipt-${txnid}`;
// Domain-separated HMAC; existing secret stays server-only, never sent to the browser.
export async function grantDonorReceiptAccess(txnid: string, salt: string) {
  setCookie(cookieName(txnid), await createReceiptAccess(txnid, salt), {
    httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: RECEIPT_ACCESS_SECONDS,
  });
}
export async function hasDonorReceiptAccess(txnid: string) {
  return verifyReceiptAccess(txnid, getCookie(cookieName(txnid)), process.env["PAYU_LIVE_SALT"]);
}