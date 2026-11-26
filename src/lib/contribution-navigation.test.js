import { expect, test } from "bun:test";
import { DONATION_PATH } from "./support-config";

test("contribution intent resolves to the internal donation portal, never external contact", () => {
  expect(DONATION_PATH).toBe("/donate");
  const destination = new URL(DONATION_PATH, "https://sjkmjotana.org");
  expect(destination.origin).toBe("https://sjkmjotana.org");
  expect(destination.search).toBe("");
});
test("donation pages and homepage offer no WhatsApp donation enquiry", async () => {
  for (const f of ["../routes/support.tsx", "../routes/donate.index.tsx", "../components/event-hub.tsx"]) {
    const src = await Bun.file(new URL(f, import.meta.url)).text();
    expect(src.includes("supportInquiry")).toBe(false);
    expect(src.includes("customInquiryHref")).toBe(false);
  }
});
