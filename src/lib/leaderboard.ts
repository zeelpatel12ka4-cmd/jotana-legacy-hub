import { z } from "zod";

export const LEADERBOARD_MAX_AMOUNT = 999_999_999_999.99;

export const leaderboardAmount = z.string().trim()
  .regex(/^\d{1,12}(?:\.\d{1,2})?$/, "Enter a positive INR amount with at most 2 decimal places")
  .refine(value => Number(value) > 0 && Number(value) <= LEADERBOARD_MAX_AMOUNT, "Amount is outside the allowed range");

export function normalizeLeaderboardMobile(value: string) {
  const digits = value.replace(/\D/g, "");
  const national = digits.length === 12 && digits.startsWith("91") ? digits.slice(2)
    : digits.length === 11 && digits.startsWith("0") ? digits.slice(1) : digits;
  return /^[6-9]\d{9}$/.test(national) ? `91${national}` : null;
}

const donorName = z.string().trim().min(2, "Donor name is required").max(120, "Donor name is too long");
const donorAddress = z.string().trim().min(2, "Address is required").max(240, "Address is too long");
const donorMobile = z.string().trim().nullish()
  .refine(value => !value || normalizeLeaderboardMobile(value) !== null, "Enter a valid Indian 10-digit mobile number")
  .transform(value => value ? normalizeLeaderboardMobile(value)! : null);
const donorReference = z.string().trim().max(500, "Reference is too long").nullish()
  .transform(value => value || null);

export const createLeaderboardDonorInput = z.object({
  donorName,
  address: donorAddress,
  mobile: donorMobile,
  reference: donorReference,
  amount: leaderboardAmount,
});

export const updateLeaderboardDonorInput = z.object({
  id: z.string().uuid(),
  donorName,
  address: donorAddress,
  reference: donorReference,
});

export const addLeaderboardDonationInput = z.object({
  id: z.string().uuid(),
  amount: leaderboardAmount,
});

export const setLeaderboardAmountInput = z.object({
  id: z.string().uuid(),
  amount: leaderboardAmount,
  currentAmount: leaderboardAmount,
  confirmed: z.literal(true, { errorMap: () => ({ message: "Confirm that this replaces the current cumulative amount" }) }),
});

export const deleteLeaderboardDonorInput = z.object({ id: z.string().uuid() });

export type PublicLeaderboardDonor = {
  rank: number;
  donorName: string;
  address: string;
  total: number;
};

type LeaderboardValues = { donor_name: string; address: string; total: number | string };
const compareText = (a: string, b: string) => a.normalize("NFC") < b.normalize("NFC") ? -1 : a.normalize("NFC") > b.normalize("NFC") ? 1 : 0;

export function rankLeaderboard(rows: readonly LeaderboardValues[]): PublicLeaderboardDonor[] {
  return rows.map(row => ({ donorName: row.donor_name, address: row.address, total: Number(row.total) }))
    .sort((a, b) => b.total - a.total || compareText(a.donorName, b.donorName) || compareText(a.address, b.address))
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

export function formatLeaderboardInr(value: number) {
  return `₹${value.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export type LeaderboardSummary = {
  donorCount: number;
  totalAmount: number;
  lastUpdated: string | null;
};

type LeaderboardSummaryValues = { total: number | string; updated_at: string };

export function summarizeLeaderboard(rows: readonly LeaderboardSummaryValues[]): LeaderboardSummary {
  let totalAmount = 0;
  let lastUpdated: string | null = null;
  for (const row of rows) {
    totalAmount += Number(row.total);
    if (!lastUpdated || Date.parse(row.updated_at) > Date.parse(lastUpdated)) lastUpdated = row.updated_at;
  }
  return { donorCount: rows.length, totalAmount: Number(totalAmount.toFixed(2)), lastUpdated };
}

export function formatLeaderboardUpdatedAt(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(date);
}

export function isUniqueViolation(error: { code?: string } | null) {
  return error?.code === "23505";
}
