// Builds a wa.me link for an Indian mobile number; returns null for anything that is not a valid 10-digit mobile.
export function indianWhatsappNumber(phone: string | null | undefined): string | null {
  let d = (phone ?? "").replace(/[\s\-().]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `91${d}` : null;
}

export function receiptWhatsappLink(phone: string | null | undefined, donorName: string, receiptNumber: string): string | null {
  const n = indianWhatsappNumber(phone);
  if (!n) return null;
  const text = `જય શ્રી કૃષ્ણ ${donorName}, શ્રી જોટાણા કેળવણી મંડળને આપના ઉદાર સહયોગ બદલ હૃદયપૂર્વક આભાર. આપની દાન રસીદ (${receiptNumber}) PDF રૂપે અલગથી મોકલવામાં આવશે.\n\nDear ${donorName}, thank you for your generous contribution to Shree Jotana Kelavani Mandal. Your donation receipt (${receiptNumber}) will be attached separately as a PDF.`;
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}
