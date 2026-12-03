// Browser-safe receipt rules shared by the PayU return handler, admin functions and the receipt view.
export const RECEIPT_DELIVERY_STATUSES = ["not_issued", "pending", "sent", "failed", "not_configured", "test_suppressed"] as const;
export type ReceiptDelivery = (typeof RECEIPT_DELIVERY_STATUSES)[number];

// TEST receipts are never emailed to donors; Live receipts are emailed only once a provider is configured.
export function receiptDeliveryDecision(mode: string, providerConfigured: boolean): "send" | ReceiptDelivery {
  if (mode !== "live") return "test_suppressed";
  return providerConfigured ? "send" : "not_configured";
}

export function canIssueReceipt(r: { status: string; verified_at?: string | null; mode: string }) {
  return r.status === "success" && Boolean(r.verified_at) && (r.mode === "live" || r.mode === "test");
}

export function canDownloadDonorReceipt(r: { status: string; verified_at?: string | null; mode: string }, ownsPayment: boolean) {
  return ownsPayment && r.mode === "live" && r.status === "success" && Boolean(r.verified_at);
}

export type DonorReceiptData = Omit<ReceiptData, "donor_email" | "donor_phone">;

export type ReceiptData = { receipt_number: string; receipt_issued_at: string | null; donor_name: string; donor_email: string; donor_phone: string;
  category: string; amount: number; txnid: string; payu_mihpayid: string | null; verified_at: string | null; mode: string };

export const receiptCopy = {
  trust: "શ્રી જોટાણા કેળવણી મંડળ", trustEn: "Shree Jotana Kelavani Mandal", event: "અમૃત મહોત્સવ 2026 / Amrut Mahotsav 2026",
  title: "સહયોગ સ્વીકૃતિ / Donation Acknowledgment",
  testBanner: "TEST MODE — આ વાસ્તવિક ચુકવણી કે રસીદ નથી / Not a real payment or receipt",
  note: "આ ઓનલાઇન સહયોગની સ્વીકૃતિ છે. આ દસ્તાવેજ કોઈ કર મુક્તિ (80G વગેરે) દર્શાવતો નથી. / This acknowledges an online contribution verified with PayU. It does not certify any tax exemption.",
  thanks: "આપના ઉદાર સહયોગ બદલ હૃદયપૂર્વક આભાર. / Thank you for your generous support.",
} as const;
