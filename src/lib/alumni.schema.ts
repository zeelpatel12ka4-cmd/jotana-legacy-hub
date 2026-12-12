import { z } from "zod/v4";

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
    .number({ error: `${label} પસંદ કરો / Select ${label}` })
    .int()
    .min(FIRST_YEAR, {
      error: `વર્ષ ${FIRST_YEAR}–${LAST_YEAR} વચ્ચે હોવું જોઈએ / Year must be ${FIRST_YEAR}–${LAST_YEAR}`,
    })
    .max(LAST_YEAR, {
      error: `વર્ષ ${FIRST_YEAR}–${LAST_YEAR} વચ્ચે હોવું જોઈએ / Year must be ${FIRST_YEAR}–${LAST_YEAR}`,
    });

export const detailsSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, { error: "પૂરું નામ લખો / Enter your full name" })
      .max(80, { error: "નામ 80 અક્ષરથી ઓછું રાખો / Name must be under 80 characters" }),
    village: z
      .string()
      .trim()
      .min(2, { error: "ગામનું નામ લખો / Enter your village" })
      .max(60, { error: "ગામનું નામ 60 અક્ષરથી ઓછું રાખો / Village must be under 60 characters" }),
    mobile: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, {
        error: "માન્ય 10 અંકનો મોબાઇલ નંબર લખો / Enter a valid 10-digit mobile number",
      }),
    study_from: year("from year"),
    study_to: year("to year"),
    email: z
      .string()
      .trim()
      .max(255)
      .refine((v) => v === "" || EMAIL_RE.test(v), {
        error: "માન્ય ઇમેઇલ લખો / Enter a valid email",
      })
      .default(""),
    current_address: z
      .string()
      .trim()
      .max(500, { error: "સરનામું 500 અક્ષરથી ઓછું રાખો / Address must be under 500 characters" })
      .default(""),
  })
  .refine((d) => d.study_to >= d.study_from, {
    path: ["study_to"],
    error: "‘સુધી’ વર્ષ ‘થી’ વર્ષ પછીનું હોવું જોઈએ / ‘To’ year must not be before ‘From’ year",
  });

export const registrationSchema = detailsSchema;

export type DetailsInput = z.input<typeof detailsSchema>;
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
