import { amountInWordsIndian, type DonorReceiptData, type ReceiptData } from "./receipt";
const OFFLINE_LABEL: Record<string, string> = { cash: "રોકડા / Cash", cheque: "ચેક / Cheque", bank_transfer: "Bank Transfer", upi: "UPI" };

export const RECEIPT_PAGE = { widthMm: 297, heightMm: 210, widthPx: 1122, heightPx: 793 } as const;

function receiptDate(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" });
}

// Only stored facts populate the master. Verification time is not the actual payment time.
export function masterReceiptFields(r: ReceiptData | DonorReceiptData) {
  return [
    { key: "number", label: "પહોંચ નંબર", value: r.receipt_number },
    { key: "issued", label: "તારીખ", value: receiptDate(r.receipt_issued_at) },
    { key: "name", label: "શ્રીમાન/શ્રીમતી", value: r.donor_name },
    { key: "haste", label: "હસ્તે", value: r.money_donor_name?.trim() || r.received_via?.trim() || "" },
    { key: "amount", label: "આપણા તરફથી રૂા.", value: r.amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) },
    { key: "words", label: "અંકે રૂપિયા", value: amountInWordsIndian(r.amount) },
    { key: "payment", label: "રોકડા/ચેક/ઓનલાઈન વિગત", value: r.offline_payment_method ? `${OFFLINE_LABEL[r.offline_payment_method] ?? r.offline_payment_method}${r.offline_payment_reference ? ` · ${r.offline_payment_reference}` : ""}` : `PayU Online${r.payu_payment_mode ? ` · ${r.payu_payment_mode}` : ""}${r.payu_mihpayid ? ` · ${r.payu_mihpayid}` : ""}` },
    { key: "paid", label: "ચુકવણી તારીખ", value: receiptDate(r.payment_date) },
    { key: "purpose", label: "આ રકમ આપની સૂચના મુજબ", value: r.category },
    { key: "address", label: "નાણાં આપનારનું સરનામું", value: r.donor_address?.trim() || "" },
    { key: "phone", label: "મો.નં.", value: r.donor_phone || "" },
  ];
}