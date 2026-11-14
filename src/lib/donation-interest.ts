import { z } from "zod";
import { MAX_DONATION_RUPEES } from "./payu-hash";
import { donationPurposeInput } from "./donation-input";

// Browser-safe schema shared by the offline interest form and its server handler.
const optional = (max: number) => z.string().trim().max(max).optional().transform(v => (v ? v : undefined));

export const donationInterestInput = z.object({
  name: z.string().trim().min(2).max(80).regex(/^[^<>{}]+$/),
  phone: z.string().trim().regex(/^[6-9][0-9]{9}$/),
  email: z.union([z.literal(""), z.string().trim().email().max(120)]).optional().transform(v => (v ? v : undefined)),
  category: donationPurposeInput,
  amount: z.string().trim().regex(/^[0-9]{1,9}$/).refine(v => Number(v) >= 1 && Number(v) <= MAX_DONATION_RUPEES),
  method: z.enum(["cash", "cheque"]),
  city: optional(80),
  message: optional(500),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});
export type DonationInterestForm = z.input<typeof donationInterestInput>;
