import { z } from "zod";

// Browser-safe rules shared by admin server functions and tests.
export const FOLLOW_UP_STATUSES = ["new", "contacted", "closed"] as const;
export const followUpUpdateInput = z.object({ id: z.string().uuid(), status: z.enum(FOLLOW_UP_STATUSES) });

export type OnlineRow = { status: string; mode: string; amount: number | string };
export type InterestRow = { expected_amount: number | string };

// Received total counts only PayU-verified successes in live mode. Test-mode successes are reported separately
// and offline interests are never part of any received figure.
export function summarizeOnline(rows: OnlineRow[]) {
  const verified = rows.filter(r => r.status === "success");
  const sum = (xs: OnlineRow[]) => xs.reduce((t, r) => t + Number(r.amount), 0);
  const live = verified.filter(r => r.mode === "live");
  const test = verified.filter(r => r.mode !== "live");
  return { receivedTotal: sum(live), receivedCount: live.length, testSuccessTotal: sum(test), testSuccessCount: test.length };
}

export function summarizeInterests(rows: InterestRow[]) {
  return { expectedTotal: rows.reduce((t, r) => t + Number(r.expected_amount), 0), count: rows.length };
}

export const ADMIN_FORBIDDEN = "Forbidden";
export function assertAdmin(isAdmin: unknown) {
  if (isAdmin !== true) throw new Error(ADMIN_FORBIDDEN);
}
