import { z } from "zod";

// Admin attestation from the PayU dashboard. Browser-safe so the form and server share one rule.
export const manualVerificationInput = z.object({
  txnid: z.string().regex(/^SJKM[0-9a-f]{24}$/),
  mihpayid: z.string().trim().regex(/^[1-9]\d{0,29}$/, "PayU payment ID must be numeric"),
  amount: z.string().trim().regex(/^\d{1,9}(\.\d{1,2})?$/, "Enter the amount shown in PayU"),
  paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter the payment date"),
  note: z.string().trim().min(10, "Audit note must confirm you checked the PayU dashboard").max(500),
});
export type ManualVerificationInput = z.infer<typeof manualVerificationInput>;
export type ManualRow = { mode: string; status: string; amount: number; payu_mihpayid: string | null };

/** Returns a reason string when the attestation must be refused, or null when it may proceed. */
export function manualVerificationProblem(row: ManualRow, input: ManualVerificationInput, today: string): string | null {
  if (row.mode !== "live") return "Only LIVE donations can be manually verified.";
  if (row.status !== "initiated" && row.status !== "pending") return "Only initiated or pending donations can be manually verified.";
  if (row.payu_mihpayid && row.payu_mihpayid !== input.mihpayid) return "A different PayU ID is already stored for this donation.";
  if (Math.round(Number(input.amount) * 100) !== Math.round(Number(row.amount) * 100)) return "Amount does not exactly match this donation's order amount.";
  const d = new Date(`${input.paymentDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== input.paymentDate) return "Payment date is not a valid date.";
  if (input.paymentDate > today) return "Payment date cannot be in the future.";
  return null;
}

/** Returns a refusal when this PayU payment ID is already recorded on a different donation. */
export function duplicatePayuIdProblem(otherTxnid: string | null | undefined, txnid: string): string | null {
  if (otherTxnid && otherTxnid !== txnid) return `This PayU payment ID is already recorded on donation ${otherTxnid}.`;
  return null;
}
