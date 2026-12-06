import { z } from "zod";
import { donationPurposes } from "./event-content";
import { payuPaymentDate } from "./payu-payment-date";
import { PAYU_PRODUCT_INFO, type PayuMode } from "./payu-hash";

export const PAYU_TEST_VERIFY_ENDPOINT = "https://test.payu.in/merchant/postservice?form=2";
export const PAYU_LIVE_VERIFY_ENDPOINT = "https://info.payu.in/merchant/postservice.php?form=2";
export const verifyPaymentHashString = (key: string, txnid: string, salt: string) => `${key}|verify_payment|${txnid}|${salt}`;
export const getPayuVerificationEndpoint = (mode: PayuMode) => mode === "live" ? PAYU_LIVE_VERIFY_ENDPOINT : PAYU_TEST_VERIFY_ENDPOINT;
export type StoredOrder = { txnid: string; amount: number; donor_name: string; donor_email: string; category: string; mode: string };
export function matchesCallbackOrder(fields: Record<string, string | undefined>, row: StoredOrder, key: string) {
  return callbackOrderMismatches(fields, row, key).length === 0;
}

// Field names only, never donor/provider values: diagnose without relaxing exact order matching.
export function callbackOrderMismatches(fields: Record<string, string | undefined>, row: StoredOrder, key: string): string[] {
  const purpose = donationPurposes.some(p => p === row.category) ? row.category : "";
  const checks: [string, boolean][] = [
    ["mode", row.mode === "test" || row.mode === "live"], ["key", fields["key"] === key],
    ["txnid", fields["txnid"] === row.txnid],
    ["amount", /^\d+(\.\d{1,2})?$/.test(fields["amount"] ?? "") && Number(fields["amount"]) === row.amount],
    ["productinfo", fields["productinfo"] === PAYU_PRODUCT_INFO], ["firstname", fields["firstname"] === row.donor_name],
    ["email", fields["email"] === row.donor_email], ["udf1", (fields["udf1"] ?? "") === purpose],
    ...["udf2", "udf3", "udf4", "udf5"].map(k => [k, !fields[k]] as [string, boolean]),
  ];
  return checks.filter(([, matched]) => !matched).map(([name]) => name);
}

const transaction = z.object({
  // PayU's legacy verify_payment examples distinguish order amount from discounted amt.
  txnid: z.string(), transaction_amount: z.union([z.string().regex(/^\d+(\.\d{1,2})?$/), z.number().finite().positive()]),
  productinfo: z.string(), firstname: z.string(), email: z.string().optional(), udf1: z.string().optional(),
  udf2: z.string().optional(), udf3: z.string().optional(), udf4: z.string().optional(), udf5: z.string().optional(),
  mihpayid: z.union([z.string().regex(/^[1-9]\d*$/), z.number().int().positive().safe()]).transform(String),
  status: z.string(), unmappedstatus: z.string(), mode: z.string().optional(), addedon: z.unknown().optional(),
});
const response = z.object({ status: z.literal(1), transaction_details: z.record(z.unknown()) });

// Missing, malformed, mismatched, authorized-only or unavailable responses never establish success.
// expectedPayuId: a callback/stored PayU ID that must match, or null only for the authenticated admin
// Verify Payment recheck where no ID was ever stored; then PayU's own validated numeric mihpayid is adopted.
export function verifiedPayuPayment(payload: unknown, row: StoredOrder, expectedPayuId: string | null) {
  const parsed = response.safeParse(payload);
  if (!parsed.success || (row.mode !== "test" && row.mode !== "live")) return null;
  const result = transaction.safeParse(parsed.data.transaction_details[row.txnid]);
  if (!result.success) return null;
  const t = result.data;
  if (t.txnid !== row.txnid || Number(t.transaction_amount) !== row.amount || t.productinfo !== PAYU_PRODUCT_INFO
    || t.firstname !== row.donor_name || (t.email !== undefined && t.email !== row.donor_email)
    || (t.udf1 !== undefined && t.udf1 !== (donationPurposes.some(p => p === row.category) ? row.category : ""))
    || [t.udf2, t.udf3, t.udf4, t.udf5].some(v => v !== undefined && v !== "")
    || (expectedPayuId !== null && t.mihpayid !== expectedPayuId) || t.status !== "success" || t.unmappedstatus !== "captured") return null;
  const paymentDate = payuPaymentDate(t.addedon);
  return { id: t.mihpayid, mode: t.mode ?? null, ...(paymentDate ? { paymentDate } : {}) };
}

export function shouldProcessPayuReturn(status: string) {
  return status !== "success";
}

export function canRecheckPayu(row: { status: string; mode: string }) {
  return (row.status === "pending" || row.status === "initiated") && row.mode === "live";
}