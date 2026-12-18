import { z } from "zod";
import { createLeaderboardDonorInput, normalizeLeaderboardMobile } from "./leaderboard";

export const LEADERBOARD_CSV_HEADERS = ["Donor Name", "Address", "Mobile Number", "Total Amount"] as const;
export const LEADERBOARD_RECEIPT_CSV_HEADERS = ["Donation Received Status", "Received Through", "Date Received"] as const;
export const LEADERBOARD_IMPORT_HEADERS = [...LEADERBOARD_CSV_HEADERS, ...LEADERBOARD_RECEIPT_CSV_HEADERS] as const;
export const LEADERBOARD_EXPORT_HEADERS = ["Rank", "Donor Name", "Address", "Mobile Number", "Current Total Amount", ...LEADERBOARD_RECEIPT_CSV_HEADERS] as const;
export const LEADERBOARD_IMPORT_MAX_ROWS = 1000;
export type LeaderboardExportStatus = "all" | "pending" | "received";

/** RFC 4180 parser: quoted fields, escaped quotes, commas/newlines inside quotes, CRLF, BOM. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false, i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') { field += '"'; i += 2; continue; }
        quoted = false; i++; continue;
      }
      field += c; i++; continue;
    }
    if (c === '"' && field === "") { quoted = true; i++; continue; }
    if (c === ",") { row.push(field); field = ""; i++; continue; }
    if (c === "\r" || c === "\n") {
      row.push(field); rows.push(row); row = []; field = "";
      i += c === "\r" && src[i + 1] === "\n" ? 2 : 1; continue;
    }
    field += c; i++;
  }
  if (quoted) throw new Error("Unclosed quoted field – અપૂર્ણ અવતરણ ચિહ્ન");
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.some(v => v.trim() !== ""));
}

export type ImportRow = {
  rowNumber: number;
  donorName: string;
  address: string;
  mobile: string;
  amount: string;
  donationReceivedStatus: string;
  receivedThrough: string;
  receivedOn: string;
};

export function csvToImportRows(text: string): ImportRow[] {
  const rows = parseCsv(text);
  if (rows.length === 0) throw new Error("The CSV file is empty – CSV ફાઇલ ખાલી છે");
  const header = rows[0]!.map(h => h.trim());
  const legacy = header.length === LEADERBOARD_CSV_HEADERS.length && LEADERBOARD_CSV_HEADERS.every((h, i) => header[i] === h);
  const extended = header.length === LEADERBOARD_IMPORT_HEADERS.length && LEADERBOARD_IMPORT_HEADERS.every((h, i) => header[i] === h);
  if (!legacy && !extended) {
    throw new Error(`Use the original 4-column or extended 7-column template: ${LEADERBOARD_IMPORT_HEADERS.join(",")} – મૂળ 4 અથવા વિસ્તૃત 7 કૉલમ ટેમ્પલેટ વાપરો`);
  }
  if (rows.length === 1) throw new Error("The CSV has no donor rows – CSV માં કોઈ દાતા નથી");
  if (rows.length - 1 > LEADERBOARD_IMPORT_MAX_ROWS) throw new Error(`At most ${LEADERBOARD_IMPORT_MAX_ROWS} rows per import`);
  return rows.slice(1).map((r, i) => ({
    rowNumber: i + 2,
    donorName: r[0] ?? "",
    address: r[1] ?? "",
    mobile: r[2] ?? "",
    amount: r[3] ?? "",
    donationReceivedStatus: extended ? r[4] ?? "" : "pending",
    receivedThrough: extended ? r[5] ?? "" : "",
    receivedOn: extended ? r[6] ?? "" : "",
    ...(r.length !== header.length ? { malformed: true } : {}),
  }));
}

export const importRowInput = z.object({
  rowNumber: z.number().int().min(2).max(LEADERBOARD_IMPORT_MAX_ROWS + 1),
  donorName: z.string().max(1000),
  address: z.string().max(2000),
  mobile: z.string().max(100),
  amount: z.string().max(100),
  donationReceivedStatus: z.string().max(20).default("pending"),
  receivedThrough: z.string().max(20).default(""),
  receivedOn: z.string().max(100).default(""),
  malformed: z.boolean().optional(),
});
export const importLeaderboardInput = z.object({
  rows: z.array(importRowInput).min(1).max(LEADERBOARD_IMPORT_MAX_ROWS),
  /** Row numbers the admin explicitly resolved as new donors despite a possible name match. */
  confirmedNewRows: z.array(z.number().int()).max(LEADERBOARD_IMPORT_MAX_ROWS),
  expectedNewCount: z.number().int().min(0),
});

export type ImportStatus = "ready" | "duplicate" | "review" | "invalid";
export type AnalyzedRow = ImportRow & {
  status: ImportStatus;
  reason: string;
  normalized?: {
    donorName: string;
    address: string;
    mobile: string | null;
    amount: string;
    donationReceivedStatus: "pending" | "received";
    receivedThrough: "online" | "offline" | "cheque" | null;
    receivedOn: string | null;
  };
};
export type ExistingDonor = { donor_name: string; mobile: string | null };

export const normalizeNameKey = (name: string) => name.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase();

/** Classifies rows. Never matches to update: duplicates are skipped, name matches need review. */
export function analyzeImportRows(rows: readonly (ImportRow & { malformed?: boolean | undefined })[], existing: readonly ExistingDonor[]): AnalyzedRow[] {
  const dbMobiles = new Set(existing.flatMap(d => d.mobile ? [d.mobile] : []));
  const dbNames = new Map<string, ExistingDonor[]>();
  for (const d of existing) { const k = normalizeNameKey(d.donor_name); dbNames.set(k, [...(dbNames.get(k) ?? []), d]); }
  const fileMobiles = new Map<string, number>();
  const fileNames = new Map<string, number>();
  return rows.map(row => {
    const base = {
      rowNumber: row.rowNumber,
      donorName: row.donorName,
      address: row.address,
      mobile: row.mobile,
      amount: row.amount,
      donationReceivedStatus: row.donationReceivedStatus,
      receivedThrough: row.receivedThrough,
      receivedOn: row.receivedOn,
    };
    if (row.malformed) return { ...base, status: "invalid" as const, reason: "Row column count must match its 4-column or 7-column header – પંક્તિના કૉલમ હેડર મુજબ હોવા જોઈએ" };
    const parsed = createLeaderboardDonorInput.safeParse({
      donorName: row.donorName.normalize("NFC"),
      address: row.address.normalize("NFC"),
      mobile: row.mobile,
      amount: row.amount.trim(),
      donationReceivedStatus: row.donationReceivedStatus.trim(),
      receivedThrough: row.receivedThrough.trim(),
      receivedOn: row.receivedOn.trim(),
    });
    if (!parsed.success) return { ...base, status: "invalid" as const, reason: parsed.error.issues.map(i => i.message).join("; ") };
    const n = parsed.data;
    const normalized = {
      donorName: n.donorName,
      address: n.address,
      mobile: n.mobile ?? null,
      amount: n.amount,
      donationReceivedStatus: n.donationReceivedStatus,
      receivedThrough: n.receivedThrough,
      receivedOn: n.receivedOn,
    };
    if (n.mobile && dbMobiles.has(n.mobile)) return { ...base, normalized, status: "duplicate" as const, reason: "Mobile already exists on the leaderboard; existing donor is never updated – આ મોબાઇલ પહેલેથી છે, દાતા બદલાશે નહીં" };
    if (n.mobile && fileMobiles.has(n.mobile)) return { ...base, normalized, status: "duplicate" as const, reason: `Mobile repeats row ${fileMobiles.get(n.mobile)} in this file – આ ફાઇલમાં મોબાઇલ પુનરાવર્તિત છે` };
    if (n.mobile) fileMobiles.set(n.mobile, row.rowNumber);
    const key = normalizeNameKey(n.donorName);
    const dbMatch = dbNames.get(key);
    const fileMatch = fileNames.get(key);
    if (!fileNames.has(key)) fileNames.set(key, row.rowNumber);
    if (dbMatch) return { ...base, normalized, status: "review" as const, reason: (n.mobile ? "Same name as an existing donor with a different mobile" : "Same name as an existing donor") + " – possible duplicate, review before importing – સંભવિત પુનરાવર્તન, તપાસો" };
    if (fileMatch !== undefined) return { ...base, normalized, status: "review" as const, reason: `Same name as row ${fileMatch} in this file – possible duplicate, review – સંભવિત પુનરાવર્તન` };
    return { ...base, normalized, status: "ready" as const, reason: "New donor – નવા દાતા" };
  });
}

export function summarizeImport(rows: readonly AnalyzedRow[], confirmed: ReadonlySet<number>) {
  const count = (s: ImportStatus) => rows.filter(r => r.status === s).length;
  const confirmedReview = rows.filter(r => r.status === "review" && confirmed.has(r.rowNumber)).length;
  return { total: rows.length, ready: count("ready"), duplicate: count("duplicate"), review: count("review"), invalid: count("invalid"), toImport: count("ready") + confirmedReview };
}

/** Neutralizes spreadsheet formulas in text cells and quotes as needed. */
export function csvCell(value: string | number | null | undefined, { text = true } = {}) {
  let s = value === null || value === undefined ? "" : String(value);
  if (text && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
const line = (cells: string[]) => cells.join(",");
const BOM = "\uFEFF";

export function leaderboardTemplateCsv() {
  return BOM + line(LEADERBOARD_IMPORT_HEADERS.map(h => csvCell(h))) + "\r\n";
}

export function leaderboardExportCsv(donors: readonly {
  donor_name: string;
  address: string;
  mobile: string | null;
  total: number;
  donation_received_status?: "pending" | "received";
  received_through?: "online" | "offline" | "cheque" | null;
  received_on?: string | null;
}[], statusFilter: LeaderboardExportStatus = "all") {
  const matching = statusFilter === "all" ? [...donors] : donors.filter(d => d.donation_received_status === statusFilter);
  const sorted = matching.sort((a, b) => b.total - a.total || (a.donor_name < b.donor_name ? -1 : a.donor_name > b.donor_name ? 1 : 0));
  const body = sorted.map((d, i) => {
    const status = d.donation_received_status ?? "pending";
    const received = status === "received";
    return line([
      String(i + 1),
      csvCell(d.donor_name),
      csvCell(d.address),
      csvCell(d.mobile ?? ""),
      csvCell(d.total.toFixed(2), { text: false }),
      csvCell(status),
      csvCell(received ? d.received_through ?? "" : ""),
      csvCell(received ? d.received_on ?? "" : ""),
    ]);
  });
  return BOM + [line(LEADERBOARD_EXPORT_HEADERS.map(h => csvCell(h))), ...body].join("\r\n") + "\r\n";
}

export function skippedRowsCsv(rows: readonly {
  rowNumber: number;
  donorName: string;
  address: string;
  mobile: string;
  amount: string;
  donationReceivedStatus: string;
  receivedThrough: string;
  receivedOn: string;
  reason: string;
}[]) {
  const head = ["Row Number", ...LEADERBOARD_IMPORT_HEADERS, "Reason"];
  const body = rows.map(r => line([
    String(r.rowNumber),
    csvCell(r.donorName),
    csvCell(r.address),
    csvCell(r.mobile),
    csvCell(r.amount),
    csvCell(r.donationReceivedStatus),
    csvCell(r.receivedThrough),
    csvCell(r.receivedOn),
    csvCell(r.reason),
  ]));
  return BOM + [line(head.map(h => csvCell(h))), ...body].join("\r\n") + "\r\n";
}

export { normalizeLeaderboardMobile };
