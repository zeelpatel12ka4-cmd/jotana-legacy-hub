import { canRecheckPayu, verifiedPayuPayment, type StoredOrder } from "./payu-verification";
import { requestPayuVerification, safeErrorDetail } from "./payu-verify-request";

type Order = StoredOrder & { status: string; payu_mihpayid: string | null };
type Verified = NonNullable<ReturnType<typeof verifiedPayuPayment>>;
type Dependencies = {
  key: string | undefined; salt: string | undefined; fetch?: (input: string, init: RequestInit) => Promise<Response>;
  // previousPayuId: the stored ID the guarded update must still find (null = must still be null).
  save: (verified: Verified, previousPayuId: string | null) => Promise<boolean>;
  receipt: () => Promise<string | null>;
};
// Called only after the server function's authenticated admin check. DTOs never contain provider data.
export async function recheckPendingLivePayment(row: Order, deps: Dependencies) {
  const failed = (message: string) => ({ verified: false, message });
  if (!canRecheckPayu(row)) return failed("Only initiated or pending LIVE donations can be rechecked.");
  const storedId = row.payu_mihpayid ? row.payu_mihpayid : null;
  if (storedId !== null && !/^[1-9]\d*$/.test(storedId)) return failed("Not verified: the stored PayU ID is not valid, so it cannot be matched. No record was changed.");
  if (!deps.key || !deps.salt) return failed("PayU LIVE verification is not configured. No record was changed.");
  let verified: Verified | null;
  try {
    const result = await requestPayuVerification({ mode: "live", key: deps.key, salt: deps.salt, txnid: row.txnid, fetcher: deps.fetch });
    if (!result.ok) {
      console.log(JSON.stringify({ scope: "payu_recheck", stage: "verify_payment", category: "provider_http", mode: "live", http: result.http }));
      return failed(`PayU refused or could not answer the recovery verification request (HTTP ${result.http}). No record was changed; the donation remains unconfirmed.`);
    }
    verified = verifiedPayuPayment(result.payload, row, storedId);
  } catch (e) {
    const detail = safeErrorDetail(e);
    console.log(JSON.stringify({ scope: "payu_recheck", stage: "verify_payment", category: "exception_detail", error: detail.name, message: detail.message }));
    return failed("PayU verification could not be completed. No record was changed.");
  }
  if (!verified) return failed("Not verified: PayU did not confirm a matching captured successful payment. The donation remains pending; no receipt was issued.");
  try {
    if (!await deps.save(verified, storedId)) return failed("The record changed during verification. Refresh the dashboard before rechecking.");
  } catch { return failed("PayU confirmed payment, but the verified result could not be saved. Refresh and retry."); }
  try {
    const receipt = await deps.receipt();
    return { verified: true, message: receipt ? "PayU confirmed captured payment. Donation verified and receipt issued." : "Donation verified by PayU. Receipt issuance is unavailable; retry from the receipt action." };
  } catch { return { verified: true, message: "Donation verified by PayU. Receipt issuance is unavailable; retry from the receipt action." }; }
}