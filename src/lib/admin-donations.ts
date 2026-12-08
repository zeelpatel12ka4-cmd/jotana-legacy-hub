import { z } from "zod";

// Browser-safe rules shared by admin server functions and tests.
export const FOLLOW_UP_STATUSES = ["new", "contacted", "closed"] as const;
export const followUpUpdateInput = z.object({ id: z.string().uuid(), status: z.enum(FOLLOW_UP_STATUSES) });

export type OnlineRow = { status: string; mode: string; amount: number | string; verified_at?: string | null };
export type InterestRow = { expected_amount: number | string };

// Received total counts only PayU-verified successes in live mode. Test-mode successes are reported separately
// and offline interests are never part of any received figure.
// Offline admin receipts are identified by verification_source, never by payment method (PayU UPI stays online).
export const isOfflineAdminRecord = (r: { verification_source?: string | null }) => r.verification_source === "offline_admin";

export function summarizeOnline(rows: OnlineRow[]) {
  const verified = rows.filter(r => r.status === "success" && Boolean(r.verified_at));
  const sum = (xs: OnlineRow[]) => xs.reduce((t, r) => t + Number(r.amount), 0);
  const live = verified.filter(r => r.mode === "live");
  const test = verified.filter(r => r.mode === "test");
  return { receivedTotal: sum(live), receivedCount: live.length, testSuccessTotal: sum(test), testSuccessCount: test.length };
}

export function summarizeInterests(rows: InterestRow[]) {
  return { expectedTotal: rows.reduce((t, r) => t + Number(r.expected_amount), 0), count: rows.length };
}

export const ADMIN_FORBIDDEN = "Forbidden";
export function assertAdmin(isAdmin: unknown) {
  if (isAdmin !== true) throw new Error(ADMIN_FORBIDDEN);
}

// Offline collections: actual money recorded by an admin against an interest. Only "verified" rows count as received.
export const COLLECTION_MODES = ["cash", "cheque"] as const;
const today = () => new Date().toISOString().slice(0, 10);
export const recordCollectionInput = z.object({
  interestId: z.string().uuid(),
  amount: z.coerce.number().positive().max(100000000).refine(n => Math.round(n * 100) === n * 100, "Max 2 decimals"),
  collectedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(d => !Number.isNaN(Date.parse(d)) && d <= today(), "Date cannot be in the future"),
  mode: z.enum(COLLECTION_MODES),
  reference: z.string().trim().max(100).optional().transform(v => v || null),
  notes: z.string().trim().max(500).optional().transform(v => v || null),
});
export const collectionActionInput = z.discriminatedUnion("action", [
  z.object({ id: z.string().uuid(), action: z.literal("verify") }),
  z.object({ id: z.string().uuid(), action: z.literal("reverse"), reason: z.string().trim().min(3).max(500) }),
]);

export type CollectionRow = { interest_id: string; amount: number | string; status: string };
export function summarizeCollections(expected: number, rows: CollectionRow[]) {
  const sum = (s: string) => rows.filter(r => r.status === s).reduce((t, r) => t + Number(r.amount), 0);
  const received = sum("verified");
  return { expected, received, pending: sum("pending"), outstanding: Math.max(0, expected - received), excess: Math.max(0, received - expected) };
}
