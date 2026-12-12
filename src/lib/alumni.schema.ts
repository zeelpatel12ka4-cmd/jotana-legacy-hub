import { z } from "zod";

export const POSTER_CATEGORIES = ["alumni", "teacher", "staff", "well_wisher"] as const;
export type PosterCategory = (typeof POSTER_CATEGORIES)[number];
export const CATEGORY_LABELS: Record<PosterCategory, string> = {
  alumni: "પૂર્વ વિદ્યાર્થી / Alumni",
  teacher: "પૂર્વ શિક્ષક / Former teacher",
  staff: "કર્મચારી / Staff",
  well_wisher: "શુભેચ્છક / Well-wisher",
};

export const FIRST_YEAR = 1952;
export const LAST_YEAR = 2026;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const year = (label: string) =>
  z.coerce
    .number({ invalid_type_error: `${label} પસંદ કરો / Select ${label}` })
    .int()
    .min(FIRST_YEAR, {
      message: `વર્ષ ${FIRST_YEAR}–${LAST_YEAR} વચ્ચે હોવું જોઈએ / Year must be ${FIRST_YEAR}–${LAST_YEAR}`,
    })
    .max(LAST_YEAR, {
      message: `વર્ષ ${FIRST_YEAR}–${LAST_YEAR} વચ્ચે હોવું જોઈએ / Year must be ${FIRST_YEAR}–${LAST_YEAR}`,
    });

export const detailsSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, { message: "પૂરું નામ લખો / Enter your full name" })
      .max(80, { message: "નામ 80 અક્ષરથી ઓછું રાખો / Name must be under 80 characters" }),
    village: z.string().trim().min(2, { message: "ગામનું નામ લખો / Enter your village" }).max(60, {
      message: "ગામનું નામ 60 અક્ષરથી ઓછું રાખો / Village must be under 60 characters",
    }),
    mobile: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, {
        message: "માન્ય 10 અંકનો મોબાઇલ નંબર લખો / Enter a valid 10-digit mobile number",
      }),
    study_from: year("from year"),
    study_to: year("to year"),
    email: z
      .string()
      .trim()
      .max(255)
      .refine((v) => v === "" || EMAIL_RE.test(v), {
        message: "માન્ય ઇમેઇલ લખો / Enter a valid email",
      })
      .default(""),
    current_address: z
      .string()
      .trim()
      .max(500, { message: "સરનામું 500 અક્ષરથી ઓછું રાખો / Address must be under 500 characters" })
      .default(""),
  })
  .refine((d) => d.study_to >= d.study_from, {
    path: ["study_to"],
    message: "‘સુધી’ વર્ષ ‘થી’ વર્ષ પછીનું હોવું જોઈએ / ‘To’ year must not be before ‘From’ year",
  });

// A hidden bot trap is checked on the server and never included in stored rows.
export const registrationSchema = detailsSchema.and(
  z.object({
    website: z.string().max(0, "Registration could not be saved. Please try again.").default(""),
  }),
);

export type DetailsInput = Omit<z.input<typeof detailsSchema>, "study_from" | "study_to"> & {
  study_from: string | number;
  study_to: string | number;
};
export type Registration = z.output<typeof registrationSchema>;

export function toRow(d: z.output<typeof detailsSchema>) {
  return {
    full_name: d.full_name,
    village: d.village,
    mobile: d.mobile,
    study_from: d.study_from,
    study_to: d.study_to,
    email: d.email === "" ? null : d.email,
    current_address: d.current_address === "" ? null : d.current_address,
  };
}

export function registrationAddress(row: {
  current_address: string | null;
  current_city: string | null;
}) {
  return row.current_address ?? row.current_city;
}

export const alumniListInput = z.object({
  search: z
    .string()
    .trim()
    .max(80)
    .regex(/^[\p{L}\p{M}\p{N} '-]*$/u, "Search by name, village or mobile")
    .default(""),
  year: z.number().int().min(FIRST_YEAR).max(LAST_YEAR).optional(),
  page: z.number().int().min(1).max(100000).default(1),
});

const CSV_COLUMNS = [
  "full_name",
  "village",
  "mobile",
  "study_from",
  "study_to",
  "email",
  "current_address",
  "created_at",
] as const;
export function alumniCsv(rows: Array<Record<(typeof CSV_COLUMNS)[number], unknown>>) {
  const escape = (value: unknown) => {
    let text = String(value ?? "");
    if (/^[\s]*[=+\-@\t\r]/.test(text)) text = "'" + text;
    return `"${text.replace(/"/g, '""')}"`;
  };
  return (
    "\uFEFF" +
    [
      CSV_COLUMNS.join(","),
      ...rows.map((row) => CSV_COLUMNS.map((key) => escape(row[key])).join(",")),
    ].join("\r\n")
  );
}
