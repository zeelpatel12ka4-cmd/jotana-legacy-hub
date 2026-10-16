import { z } from "zod";
import { supportContent, supportInquiry, supportProjects } from "./event-content";

export const supportEnquirySchema = z.object({
  amount: z.string().regex(/^[0-9]+$/, supportContent.amountError)
    .refine(value => Number.isSafeInteger(Number(value)) && Number(value) > 0, supportContent.amountError),
  category: z.string().refine(value => value === supportContent.generalCategory || supportProjects.some(project => project.title === value), supportContent.categoryError),
});

export function projectInquiryHref(title: string) {
  if (!supportProjects.some(project => project.title === title)) return undefined;
  const url = new URL(supportInquiry.href);
  url.searchParams.set("text", `${url.searchParams.get("text") ?? ""}\n\nપ્રોજેક્ટ - ${title}.`);
  return url.toString();
}

export function customInquiryHref(input: unknown) {
  const result = supportEnquirySchema.safeParse(input);
  if (!result.success) return { error: result.error.issues[0]?.message ?? supportContent.amountError };
  const url = new URL(supportInquiry.href);
  const amount = Number(result.data.amount).toLocaleString("en-IN", { maximumFractionDigits: 0 });
  url.searchParams.set("text", `${url.searchParams.get("text") ?? ""}\n\nસૂચિત સહયોગ રકમ: ₹${amount}.\nસહયોગ શ્રેણી: ${result.data.category}.`);
  return { href: url.toString() };
}