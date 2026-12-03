import { canRecheckPayu, getPayuVerificationEndpoint, verifiedPayuPayment, verifyPaymentHashString, type StoredOrder } from "./payu-verification";
import { sha512Hex } from "./payu-hash";

type Order = StoredOrder & { status: string; payu_mihpayid: string | null };
type Verified = NonNullable<ReturnType<typeof verifiedPayuPayment>>;
type Dependencies = {
  key: string | undefined; salt: string | undefined; fetch: typeof fetch;
  save: (verified: Verified) => Promise<boolean>;
  receipt: () => Promise<string | null>;
};
// Called only after the server function's authenticated admin check. DTOs never contain provider data.
export async function recheckPendingLivePayment(row: Order, deps: Dependencies) {
  const failed = (message: string) => ({ verified: false, message });
  if (!canRecheckPayu(row)) return failed("Only pending LIVE donations can be rechecked.");
  if (!row.payu_mihpayid || !/^[1-9]\d*$/.test(row.payu_mihpayid)) return failed("Not verified: no valid stored PayU ID is available to match. No record was changed.");
  if (!deps.key || !deps.salt) return failed("PayU LIVE verification is not configured. No record was changed.");
  let verified: Verified | null;
  try {
    const hash = await sha512Hex(verifyPaymentHashString(deps.key, row.txnid, deps.salt));
    const response = await deps.fetch(getPayuVerificationEndpoint("live"), {
      method: "POST", redirect: "manual", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ key: deps.key, command: "verify_payment", var1: row.txnid, hash }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return failed("PayU verification is temporarily unavailable. No record was changed.");
    verified = verifiedPayuPayment(await response.json(), row, row.payu_mihpayid);
  } catch { return failed("PayU verification could not be completed. No record was changed."); }
  if (!verified) return failed("Not verified: PayU did not confirm a matching captured successful payment. The donation remains pending; no receipt was issued.");
  try {
    if (!await deps.save(verified)) return failed("The record changed during verification. Refresh the dashboard before rechecking.");
  } catch { return failed("PayU confirmed payment, but the verified result could not be saved. Refresh and retry."); }
  try {
    const receipt = await deps.receipt();
    return { verified: true, message: receipt ? "PayU confirmed captured payment. Donation verified and receipt issued." : "Donation verified by PayU. Receipt issuance is unavailable; retry from the receipt action." };
  } catch { return { verified: true, message: "Donation verified by PayU. Receipt issuance is unavailable; retry from the receipt action." }; }
}