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

export type DonorReceiptData = Omit<ReceiptData, "donor_email">;

export type ReceiptData = { receipt_number: string; receipt_issued_at: string | null; donor_name: string; donor_email: string; donor_phone: string; donor_address?: string | null;
  category: string; amount: number; txnid: string; payu_mihpayid: string | null; payu_payment_mode?: string | null; offline_payment_method?: string | null; offline_payment_reference?: string | null; verified_at: string | null; mode: string;
   money_donor_name?: string | null; received_via?: string | null; payment_date?: string | null };

export const receiptCopy = {
  trust: "શ્રી જોટાણા કેળવણી મંડળ", trustEn: "Shree Jotana Kelavani Mandal", event: "અમૃત મહોત્સવ 2026 / Amrut Mahotsav 2026 · 1952–2026", place: "જોટાણા, ગુજરાત / Jotana, Gujarat",
  title: "સહયોગ સ્વીકૃતિ / Donation Acknowledgment",
  testBanner: "TEST MODE — આ વાસ્તવિક ચુકવણી કે રસીદ નથી / Not a real payment or receipt",
  note: "આ ઓનલાઇન સહયોગની સ્વીકૃતિ છે. આ દસ્તાવેજ કોઈ કર મુક્તિ (80G વગેરે) દર્શાવતો નથી. / This acknowledges an online contribution verified with PayU. It does not certify any tax exemption.",
  thanks: "આપના ઉદાર સહયોગ બદલ હૃદયપૂર્વક આભાર. / Thank you for your generous support.",
} as const;

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
function under1000(n: number): string {
  const h = Math.floor(n / 100), r = n % 100;
  const rest = r < 20 ? ONES[r] ?? "" : `${TENS[Math.floor(r / 10)] ?? ""}${r % 10 ? ` ${ONES[r % 10] ?? ""}` : ""}`;
  return [h ? `${ONES[h] ?? ""} Hundred` : "", rest].filter(Boolean).join(" ");
}
function integerWords(n: number): string {
  if (n === 0) return "Zero";
  const crore = Math.floor(n / 1e7), lakh = Math.floor((n % 1e7) / 1e5), thousand = Math.floor((n % 1e5) / 1e3), rest = n % 1e3;
  return [crore ? `${integerWords(crore)} Crore` : "", lakh ? `${under1000(lakh)} Lakh` : "", thousand ? `${under1000(thousand)} Thousand` : "", rest ? under1000(rest) : ""].filter(Boolean).join(" ");
}
/** Indian numbering (thousand, lakh, crore): 150000.5 -> "Rupees One Lakh Fifty Thousand and Fifty Paise Only". */
export function amountInWordsIndian(amount: number): string {
  const paiseTotal = Math.round(amount * 100);
  const rupees = Math.floor(paiseTotal / 100), paise = paiseTotal % 100;
  return `Rupees ${integerWords(rupees)}${paise ? ` and ${integerWords(paise)} Paise` : ""} Only`;
}
