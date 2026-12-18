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

const receivedDate = z.string().trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date received must use YYYY-MM-DD")
  .refine(value => {
    const [year, month, day] = value.split("-").map(Number);
    if (!year || !month || !day || month > 12) return false;
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return day <= days[month - 1]!;
  }, "Enter a valid date received");

const leaderboardReceiptStatus = z.enum(["pending", "received"]);
const leaderboardReceivedThrough = z.enum(["online", "offline", "cheque"]);

const receiptTrackingShape = {
  donationReceivedStatus: leaderboardReceiptStatus.default("pending"),
  receivedThrough: z.union([leaderboardReceivedThrough, z.literal(""), z.null(), z.undefined()])
    .transform(value => value || null),
  receivedOn: z.union([receivedDate, z.literal(""), z.null(), z.undefined()])
    .transform(value => value || null),
};

type ReceiptTrackingValues = {
  donationReceivedStatus: "pending" | "received";
  receivedThrough: "online" | "offline" | "cheque" | null;
  receivedOn: string | null;
};

function validateReceiptTracking(values: ReceiptTrackingValues, context: z.RefinementCtx) {
  if (values.donationReceivedStatus === "pending") {
    if (values.receivedThrough !== null) context.addIssue({ code: z.ZodIssueCode.custom, path: ["receivedThrough"], message: "Received through must be empty when donation is pending" });
    if (values.receivedOn !== null) context.addIssue({ code: z.ZodIssueCode.custom, path: ["receivedOn"], message: "Date received must be empty when donation is pending" });
    return;
  }
  if (values.receivedThrough === null) context.addIssue({ code: z.ZodIssueCode.custom, path: ["receivedThrough"], message: "Select how the donation was received" });
  if (values.receivedOn === null) context.addIssue({ code: z.ZodIssueCode.custom, path: ["receivedOn"], message: "Enter the date the donation was received" });
}

export const createLeaderboardDonorInput = z.object({
  donorName,
  address: donorAddress,
  mobile: donorMobile,
  reference: donorReference,
  amount: leaderboardAmount,
  ...receiptTrackingShape,
}).superRefine(validateReceiptTracking);

export const updateLeaderboardReceiptStatusInput = z.object({
  id: z.string().uuid(),
  ...receiptTrackingShape,
}).superRefine(validateReceiptTracking);

export type UpdateLeaderboardReceiptStatusInput = z.infer<typeof updateLeaderboardReceiptStatusInput>;

/** Validates private database values before narrowing them for admin-only DTOs. */
export function parseAdminLeaderboardReceiptTracking(row: {
  donation_received_status: string;
  received_through: string | null;
  received_on: string | null;
}) {
  const parsed = z.object({
    donationReceivedStatus: leaderboardReceiptStatus,
    receivedThrough: leaderboardReceivedThrough.nullable(),
    receivedOn: receivedDate.nullable(),
  }).superRefine(validateReceiptTracking).parse({
    donationReceivedStatus: row.donation_received_status,
    receivedThrough: row.received_through,
    receivedOn: row.received_on,
  });
  return {
    donation_received_status: parsed.donationReceivedStatus,
    received_through: parsed.receivedThrough,
    received_on: parsed.receivedOn,
  };
}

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

type LeaderboardValues = { donor_name: string; address: string; total: number | string; created_at?: string | null };

/** Amount descending; equal amounts keep original entry sequence (created_at, then input order). Never alphabetic. */
export function rankLeaderboard(rows: readonly LeaderboardValues[]): PublicLeaderboardDonor[] {
  const entry = (v?: string | null) => { const t = v ? Date.parse(v) : NaN; return Number.isNaN(t) ? Infinity : t; };
  return rows.map((row, index) => ({ donorName: row.donor_name, address: row.address, total: Number(row.total), at: entry(row.created_at), index }))
    .sort((a, b) => b.total - a.total || (a.at === b.at ? 0 : a.at < b.at ? -1 : 1) || a.index - b.index)
    .map(({ donorName, address, total }, index) => ({ donorName, address, total, rank: index + 1 }));
}

/** Disjoint slices from one ordered array: top 3, next 12 (ranks 4–15), rest. */
export function sliceLeaderboard<T>(donors: readonly T[]) {
  return { top: donors.slice(0, 3), next: donors.slice(3, 15), rest: donors.slice(15) };
}

export function matchesLeaderboardSearch(donor: { donorName: string; address: string }, query: string) {
  const q = query.trim().normalize("NFC").toLocaleLowerCase();
  if (!q) return true;
  return donor.donorName.normalize("NFC").toLocaleLowerCase().includes(q) || donor.address.normalize("NFC").toLocaleLowerCase().includes(q);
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
