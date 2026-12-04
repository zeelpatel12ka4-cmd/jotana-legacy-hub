import { z } from "zod";
import { donationPurposes } from "./event-content";
import { MAX_DONATION_RUPEES } from "./payu-hash";

export const donationPurposeInput = z.enum(donationPurposes);
export const donationInput = z.object({
  amount: z.string().regex(/^[0-9]{1,9}$/).refine(v => Number(v) >= 1 && Number(v) <= MAX_DONATION_RUPEES),
  category: donationPurposeInput,
  name: z.string().trim().regex(/^[A-Za-z][A-Za-z .]{1,59}$/),
  email: z.string().trim().email().max(120),
  address: z.string().trim().min(10).max(300),
  phone: z.string().trim().regex(/^[6-9][0-9]{9}$/),
});