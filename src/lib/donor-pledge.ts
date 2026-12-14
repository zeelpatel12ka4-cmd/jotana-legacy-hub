import { z } from "zod";
import { normalizeLeaderboardMobile } from "./leaderboard";

const NAME = /^[\p{L}\p{M}\s.'’-]+$/u;

export const donorPledgeInput = z.object({
  donorName: z.string().trim()
    .min(2, "કૃપા કરીને નામ લખો").max(120, "નામ ઘણું લાંબું છે")
    .refine((v: string) => NAME.test(v.normalize("NFC")), "નામમાં ફક્ત અક્ષરો લખો")
    .transform((v: string) => v.normalize("NFC")),
  mobile: z.string().trim()
    .refine(v => normalizeLeaderboardMobile(v) !== null, "માન્ય 10 અંકનો મોબાઇલ નંબર લખો")
    .transform(v => normalizeLeaderboardMobile(v)!),
  email: z.string().trim().max(255, "ઇમેઇલ ઘણો લાંબો છે").optional()
    .refine(v => !v || z.string().email().safeParse(v).success, "માન્ય ઇમેઇલ લખો")
    .transform(v => v || null),
  address: z.string().trim().min(2, "ગામ / સરનામું લખો").max(240, "સરનામું ઘણું લાંબું છે").transform((v: string) => v.normalize("NFC")),
  amount: z.string().trim().optional()
    .refine(v => !v || (/^\d{1,12}(?:\.\d{1,2})?$/.test(v) && Number(v) > 0), "માન્ય રકમ લખો")
    .transform(v => (v ? Number(v) : null)),
  message: z.string().trim().max(1000, "સંદેશ ઘણો લાંબો છે").optional().transform(v => v || null),
  publishConsent: z.boolean(),
});

export type DonorPledgeInput = z.input<typeof donorPledgeInput>;

export const updateDonorPledgeInput = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "contacted", "closed"]),
  adminPublishApproved: z.boolean(),
  adminNote: z.string().trim().max(1000).optional().transform(v => v || null),
});

/** Public listing needs BOTH donor consent and admin approval. */
export const canPublishPledge = (p: { publish_consent: boolean; admin_publish_approved: boolean }) =>
  p.publish_consent && p.admin_publish_approved;
