import { z } from "zod";
import { donateContent, donationPurposes } from "./event-content";
import { MAX_DONATION_RUPEES } from "./payu-hash";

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

export const donationInput = z.object({
  amount: z.string().regex(/^[0-9]{1,9}$/).refine(v => Number(v) >= 1 && Number(v) <= MAX_DONATION_RUPEES),
  category: donationPurposeInput,
  name: z.string().trim().regex(/^[A-Za-z][A-Za-z .]{1,59}$/),
  moneyDonorName: z.string().trim().max(80).regex(/^[\p{L}\p{M} .'’-]*$/u).optional(),
  email: z.string().trim().email().max(120),
  address: donationAddressInput,
  phone: z.string().trim().regex(/^[6-9][0-9]{9}$/),
});
