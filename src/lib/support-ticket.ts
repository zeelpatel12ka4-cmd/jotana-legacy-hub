import { z } from "zod";
import { supportTicketContent as c } from "./event-content";
import { donationAddressInput, donationNameInput, donationPurposeInput } from "./donation-input";
import { MAX_DONATION_RUPEES } from "./payu-hash";

// Browser-safe rules shared by the ticket form, server functions and tests.
export const PROBLEM_TYPES = ["receipt_not_received", "deducted_not_updated", "payment_pending", "failed_but_deducted", "other"] as const;
export const TICKET_STATUSES = ["new", "under_review", "awaiting_information", "resolved", "rejected"] as const;
export const ticketStatusLabel: Record<(typeof TICKET_STATUSES)[number], string> = {
  new: "New", under_review: "Under Review", awaiting_information: "Awaiting Information", resolved: "Resolved", rejected: "Rejected",
};

const nfc = (v: string) => v.normalize("NFC").trim();
const optText = (max: number) => z.string().transform(nfc).pipe(z.string().max(max)).optional().transform(v => v || null);
// Gujarati or English (any letters with their combining marks), spaces and . ' ’ -; at least 2 letters.
export const ticketNameInput = z.string().transform(nfc).pipe(z.string().max(80).regex(/^[\p{L}\p{M} .'’-]+$/u).refine(v => (v.match(/\p{L}/gu)?.length ?? 0) >= 2));

export const supportTicketInput = z.object({
  name: ticketNameInput,
  phone: z.string().trim().regex(/^[6-9][0-9]{9}$/),
  email: z.union([z.literal(""), z.string().trim().email().max(120)]).optional().transform(v => v || null),
  problemType: z.enum(PROBLEM_TYPES),
  reference: optText(100),
  description: optText(1000),
  // Hidden honeypot: real donors never fill it; automated submissions that do are rejected.
  website: z.string().max(0).optional(),
});

export type TicketField = "name" | "phone" | "email" | "problemType" | "reference" | "description";
export const TICKET_FIELD_ORDER: TicketField[] = ["name", "phone", "email", "problemType", "reference", "description"];
const fieldError: Record<TicketField, string> = { name: c.errName, phone: c.errPhone, email: c.errEmail, problemType: c.errProblem, reference: c.errReference, description: c.errDescription };
export function ticketFieldErrors(form: Record<TicketField, string>): Partial<Record<TicketField, string>> {
  const r = supportTicketInput.safeParse(form);
  if (r.success) return {};
  const out: Partial<Record<TicketField, string>> = {};
  for (const i of r.error.issues) { const f = i.path[0] as TicketField; if (f in fieldError) out[f] = fieldError[f]; }
  return out;
}

export const ticketUpdateInput = z.object({
  id: z.string().uuid(),
  status: z.enum(TICKET_STATUSES),
  adminNotes: z.string().trim().max(2000).optional().transform(v => v || null),
});

// Admin "Regenerate Receipt" is offered only for an existing LIVE, successful, verified donation.
export function canRegenerateReceipt(r: { mode: string; status: string; verified_at: string | null }) {
  return r.mode === "live" && r.status === "success" && Boolean(r.verified_at);
}

// Receipt actions in a ticket appear only for an eligible donation (found or manually created).
export function ticketReceiptTarget(r: { txnid: string; mode: string; status: string; verified_at: string | null } | null | undefined) {
  return r && canRegenerateReceipt(r) ? r.txnid : null;
}

export const donationLookupInput = z.object({ reference: z.string().trim().min(4).max(100) });

const today = () => new Date().toISOString().slice(0, 10);
export const manualDonationInput = z.object({
  ticketId: z.string().uuid().optional(),
  name: donationNameInput,
  moneyDonorName: z.string().trim().max(80).optional().transform(v => v || null),
  address: donationAddressInput,
  phone: z.string().trim().regex(/^[6-9][0-9]{9}$/),
  email: z.union([z.literal(""), z.string().trim().email().max(120)]).optional().transform(v => v ?? ""),
  amount: z.coerce.number().positive().max(MAX_DONATION_RUPEES).refine(n => Math.round(n * 100) === n * 100, "Max 2 decimals"),
  category: donationPurposeInput,
  paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(d => !Number.isNaN(Date.parse(d)) && d <= today(), "Payment date cannot be in the future"),
  payuId: z.string().trim().regex(/^[0-9]{6,20}$/, "PayU ID (mihpayid) must be 6–20 digits"),
  attested: z.literal(true, { errorMap: () => ({ message: "Confirm that you checked this payment in PayU" }) }),
});

/** Blocks a manual record when the PayU ID already belongs to any donation. */
export function duplicatePayuMessage(existing: { txnid: string } | null) {
  return existing ? `This PayU ID is already recorded on donation ${existing.txnid}. Use Regenerate Receipt on that record instead.` : null;
}

// Standalone admin offline donation (funds already received). Never a PayU transaction.
export const OFFLINE_METHODS = ["cash", "cheque", "bank_transfer", "upi"] as const;
export const offlineMethodLabel: Record<(typeof OFFLINE_METHODS)[number], string> = {
  cash: "Cash – રોકડ", cheque: "Cheque – ચેક", bank_transfer: "Bank Transfer – બેંક ટ્રાન્સફર", upi: "UPI – યુપીઆઈ",
};
export const offlineDonationInput = z.object({
  name: donationNameInput,
  moneyDonorName: z.string().trim().max(80).optional().transform(v => v || null),
  address: donationAddressInput,
  phone: z.string().trim().regex(/^[6-9][0-9]{9}$/),
  email: z.union([z.literal(""), z.string().trim().email().max(120)]).optional().transform(v => v ?? ""),
  amount: z.coerce.number().positive().max(MAX_DONATION_RUPEES).refine(n => Math.round(n * 100) === n * 100, "Max 2 decimals"),
  category: donationPurposeInput,
  paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(d => !Number.isNaN(Date.parse(d)) && d <= today(), "Donation date cannot be in the future"),
  method: z.enum(OFFLINE_METHODS),
  reference: z.string().trim().max(100).optional().transform(v => v || null),
  attested: z.literal(true, { errorMap: () => ({ message: "Confirm that the funds have actually been received" }) }),
}).refine(d => d.method !== "cheque" || Boolean(d.reference), { path: ["reference"], message: "Cheque number is required for cheque donations" });

/** Click-to-chat thank-you only; WhatsApp cannot attach files, so the admin attaches the downloaded PDF manually. */
export function offlineThankYouWhatsappUrl(phone: string, name: string, receiptNumber: string | null) {
  const d = phone.replace(/\D/g, "").replace(/^(91|0)(?=[6-9]\d{9}$)/, "");
  if (!/^[6-9]\d{9}$/.test(d)) return null;
  const text = [`Namaste ${name} – નમસ્તે ${name},`,
    `Thank you for your donation to Shree Jotana Kelavani Mandal.${receiptNumber ? ` Receipt No. ${receiptNumber}.` : ""} – શ્રી જોટાણા કેળવણી મંડળને આપેલા સહયોગ બદલ આભાર.`,
    "We will share your receipt PDF in this chat. – આપની રસીદ PDF આ ચેટમાં મોકલીશું."].join("\n\n");
  return `https://wa.me/91${d}?text=${encodeURIComponent(text)}`;
}
