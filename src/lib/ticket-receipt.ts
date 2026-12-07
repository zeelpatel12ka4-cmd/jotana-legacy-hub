import { z } from "zod";

// Browser-safe helpers for ticket-linked receipt sharing and donor self-service lookup.
const bi = (en: string, gu: string) => `${en} – ${gu}`;
export const ticketReceiptCopy = {
  share: bi("Share Receipt on WhatsApp", "વોટ્સએપ પર રસીદ મોકલો"),
  errPhone: bi("This ticket's mobile number is not a valid Indian mobile number. WhatsApp was not opened.", "આ ટિકિટનો મોબાઇલ નંબર માન્ય ભારતીય નંબર નથી. વોટ્સએપ ખોલવામાં આવ્યું નથી."),
  errNotReady: bi("No receipt is ready for this ticket yet. Link a verified donation receipt first.", "આ ટિકિટ માટે હજુ રસીદ તૈયાર નથી. પહેલાં ચકાસાયેલ દાનની રસીદ જોડો."),
  manualSend: bi("WhatsApp opens with the message filled in. Please review it and press Send yourself.", "વોટ્સએપમાં સંદેશ તૈયાર ખુલશે. કૃપા કરીને તપાસીને જાતે Send દબાવો."),
  lookupHeading: bi("Download Your Receipt", "આપની રસીદ ડાઉનલોડ કરો"),
  lookupIntro: bi("Enter the ticket number you received and the same mobile number you gave in the support form.", "આપને મળેલો ટિકિટ નંબર અને સપોર્ટ ફોર્મમાં આપેલો એ જ મોબાઇલ નંબર લખો."),
  ticketLabel: bi("Ticket Number", "ટિકિટ નંબર"),
  ticketPlaceholder: bi("e.g. SJKM-TKT-000001", "ઉદા. SJKM-TKT-000001"),
  phoneLabel: bi("Mobile Number (10 digits)", "મોબાઇલ નંબર (10 અંક)"),
  find: bi("Find Receipt", "રસીદ શોધો"),
  finding: bi("Checking…", "તપાસ થઈ રહી છે…"),
  errTicket: bi("Please enter a valid ticket number, e.g. SJKM-TKT-000001.", "કૃપા કરીને માન્ય ટિકિટ નંબર લખો, ઉદા. SJKM-TKT-000001."),
  errMobile: bi("Please enter a valid 10-digit mobile number.", "કૃપા કરીને માન્ય 10 અંકનો મોબાઇલ નંબર લખો."),
  noMatch: bi("We could not find a ready receipt for these details. Please check the ticket number and mobile number, or contact the helpline.", "આ વિગતો માટે તૈયાર રસીદ મળી નથી. કૃપા કરીને ટિકિટ નંબર અને મોબાઇલ નંબર તપાસો અથવા હેલ્પલાઇનનો સંપર્ક કરો."),
  notReady: bi("Your ticket is still being reviewed or the receipt is not ready yet. Please check again later.", "આપની ટિકિટની હજુ તપાસ ચાલુ છે અથવા રસીદ હજુ તૈયાર નથી. કૃપા કરીને પછી ફરી તપાસો."),
  failed: bi("Something went wrong. Please try again later.", "કંઈક ખોટું થયું. કૃપા કરીને પછી ફરી પ્રયાસ કરો."),
  ready: bi("Your receipt is ready", "આપની રસીદ તૈયાર છે"),
  download: bi("Download Receipt (PDF)", "રસીદ ડાઉનલોડ કરો (PDF)"),
  preparing: bi("Preparing…", "તૈયાર થઈ રહી છે…"),
  linkTitle: bi("Donation Receipt", "દાન રસીદ"),
  linkInvalid: bi("This receipt link is invalid, expired or has been withdrawn. Please contact the helpline.", "આ રસીદ લિંક અમાન્ય છે અથવા પાછી ખેંચવામાં આવી છે. કૃપા કરીને હેલ્પલાઇનનો સંપર્ક કરો."),
  linkLoading: bi("Loading receipt…", "રસીદ લોડ થઈ રહી છે…"),
} as const;

/** Accepts 10-digit, 0-prefixed or 91/+91-prefixed Indian mobiles; returns "91XXXXXXXXXX" or null. */
export function normalizeIndianMobile(raw: string | null | undefined): string | null {
  let d = (raw ?? "").replace(/[\s()+-]/g, "");
  if (!/^\d+$/.test(d)) return null;
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `91${d}` : null;
}

export function ticketReceiptWhatsappUrl(i: { phone: string | null; name: string; ticketNumber: string; receiptUrl: string | null }):
  { ok: true; url: string } | { ok: false; error: string } {
  if (!i.receiptUrl) return { ok: false, error: ticketReceiptCopy.errNotReady };
  const to = normalizeIndianMobile(i.phone);
  if (!to) return { ok: false, error: ticketReceiptCopy.errPhone };
  const text = [
    `Namaste ${i.name} – નમસ્તે ${i.name},`,
    `Your donation receipt for support ticket ${i.ticketNumber} is ready. – સપોર્ટ ટિકિટ ${i.ticketNumber} માટે આપની દાન રસીદ તૈયાર છે.`,
    `Download it securely here – સુરક્ષિત રીતે અહીંથી ડાઉનલોડ કરો: ${i.receiptUrl}`,
    "Shree Jotana Kelavani Mandal – શ્રી જોટાણા કેળવણી મંડળ",
  ].join("\n\n");
  return { ok: true, url: `https://wa.me/${to}?text=${encodeURIComponent(text)}` };
}

export const receiptTokenPattern = /^[A-Za-z0-9_-]{43}$/;
export function newReceiptToken() {
  const b = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export async function hashReceiptToken(token: string) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`sjkm-ticket-receipt:${token}`));
  return Array.from(new Uint8Array(h), x => x.toString(16).padStart(2, "0")).join("");
}

export const ticketLookupInput = z.object({
  ticketNumber: z.string().trim().toUpperCase().regex(/^SJKM-TKT-\d{6}$/),
  phone: z.string().trim().regex(/^[6-9][0-9]{9}$/),
});

/** Self-service rule: both details must match, ticket Resolved and a receipt linked. Mismatch and unknown ticket look identical. */
export function ticketLookupOutcome(t: { donor_phone: string; status: string; receipt_txnid: string | null } | null, phone: string):
  "no_match" | "not_ready" | "ready" {
  if (!t || t.donor_phone !== phone) return "no_match";
  return t.status === "resolved" && t.receipt_txnid ? "ready" : "not_ready";
}
