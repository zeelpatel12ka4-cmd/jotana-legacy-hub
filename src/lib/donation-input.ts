import { z } from "zod";
import { donateContent, donationPurposes } from "./event-content";
import { MAX_DONATION_RUPEES } from "./payu-hash";
import { payuName } from "./payu-name";

export const donationPurposeInput = z.enum(donationPurposes);

// Donor postal address: at least 10 letters, where spaces, digits and punctuation
// never count toward the minimum, and at most 300 characters in total.
export const ADDRESS_MIN_LETTERS = 10;
export const ADDRESS_MAX_CHARS = 300;

/** Counts letters only: spaces, digits and punctuation are excluded. */
export function addressLetterCount(value: string): number {
  return value.match(/\p{L}/gu)?.length ?? 0;
}

export const donationAddressInput = z
  .string()
  .trim()
  .max(ADDRESS_MAX_CHARS)
  .refine(v => addressLetterCount(v) >= ADDRESS_MIN_LETTERS, { message: donateContent.addressTooShort });

// Donation (receipt) names: English (A–Z) or Gujarati letters with their matras/signs, plus spaces and . ' ’ -;
// NFC-normalized; at least 2 letters, at most 60 characters. Digits (incl. Gujarati digits), other scripts and symbols are rejected.
export const DONATION_NAME_MAX = 60;
const LETTER = "A-Za-z\\u0A81-\\u0A83\\u0A85-\\u0AB9\\u0ABC-\\u0ACD\\u0AD0\\u0AE0-\\u0AE3\\u0AF9-\\u0AFF";
const NAME_CHARS = new RegExp(`^[${LETTER}][${LETTER} .'’-]*$`, "u");
const MONEY_DONOR_CHARS = new RegExp(`^[${LETTER} .'’-]*$`, "u");
const nfc = (v: string) => v.normalize("NFC").trim();
export const donationNameInput = z.string().transform(nfc).pipe(z.string().max(DONATION_NAME_MAX).regex(NAME_CHARS).refine(v => addressLetterCount(v) >= 2).refine(v => payuName(v) !== null));

export const donationInput = z.object({
  amount: z.string().regex(/^[0-9]{1,9}$/).refine(v => Number(v) >= 1 && Number(v) <= MAX_DONATION_RUPEES),
  category: donationPurposeInput,
  name: donationNameInput,
  moneyDonorName: z.string().transform(nfc).pipe(z.string().max(80).regex(MONEY_DONOR_CHARS)).optional(),
  email: z.union([z.literal(""), z.string().trim().email().max(120)]).optional().transform(v => v ?? ""),
  address: donationAddressInput,
  phone: z.string().trim().regex(/^[6-9][0-9]{9}$/),
});

export type DonationField = "amount" | "category" | "name" | "moneyDonorName" | "email" | "phone" | "address";
export const DONATION_FIELD_ORDER: DonationField[] = ["amount", "category", "name", "moneyDonorName", "email", "phone", "address"];

/** Field-specific Gujarati error for one online-form field, or "" when valid. */
export function donationFieldError(field: DonationField, raw: string): string {
  const m = donateContent.fieldErrors;
  const v = (raw ?? "").trim();
  switch (field) {
    case "amount":
      if (!v) return m.amountRequired;
      if (!/^[0-9]{1,9}$/.test(v)) return m.amountDigits;
      return Number(v) >= 1 && Number(v) <= MAX_DONATION_RUPEES ? "" : m.amountRange;
    case "category": return donationPurposeInput.safeParse(raw).success ? "" : m.categoryRequired;
    case "name": return !v ? m.nameRequired : donationNameInput.safeParse(raw).success ? "" : m.nameInvalid;
    case "moneyDonorName": return donationInput.shape.moneyDonorName.safeParse(raw).success ? "" : m.moneyDonorInvalid;
    case "email": return !v ? "" : donationInput.shape.email.safeParse(raw).success ? "" : m.emailInvalid;
    case "phone": return !v ? m.phoneRequired : donationInput.shape.phone.safeParse(raw).success ? "" : m.phoneInvalid;
    case "address": return donationAddressInput.safeParse(raw).success ? "" : donateContent.addressTooShort;
  }
}

export function donationFieldErrors(form: Record<DonationField, string>): Partial<Record<DonationField, string>> {
  const out: Partial<Record<DonationField, string>> = {};
  for (const f of DONATION_FIELD_ORDER) { const e = donationFieldError(f, form[f]); if (e) out[f] = e; }
  return out;
}
