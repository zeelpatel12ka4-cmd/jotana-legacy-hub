import { describe, expect, test } from "bun:test";
import { supportContent, supportProjects, institutionalPhotos } from "./event-content";
import { customInquiryHref, projectInquiryHref } from "./support-enquiry";

describe("Support approved proposals", () => {
  test("seven exact projects preserve approved order and proposed rupee amounts", () => {
    expect(supportProjects.map(p => [p.title, p.amount])).toEqual([
      ["વિદ્યાર્થીઓ માટે નવી આધુનિક હોસ્ટેલ", 20000000],
      ["મહાવીર છાત્રાલયનું રિનોવેશન અને આધુનિકીકરણ", 10000000],
      ["શ્રી રામ સર્વ વિદ્યાલય માટે નવી સ્કૂલ બસ", 3500000],
      ["શ્રી જાનકી કન્યા વિદ્યાલય માટે નવી સ્કૂલ બસ", 3500000],
      ["AI & Emerging Technology Lab", 3500000],
      ["સંસ્કાર કેન્દ્ર — ગામની બહેનો માટે પ્રવૃત્તિ કેન્દ્ર", 2500000],
      ["જરૂરિયાતમંદ વિદ્યાર્થીઓને શૈક્ષણિક સહાય અને તમામ સંસ્થાઓનો વિકાસ", 2500000],
    ]);
  });
  test("hostel donor proposals retain every specified figure with the room plaque at five lakh", () => {
    expect(supportProjects[0].donors.map(d => d.amount)).toEqual([20000000, 2500000, 1100000, 1100000, 1100000, 500000]);
    expect(supportProjects[0].donors.at(-1)).toEqual({ label: "વ્યક્તિગત રૂમ દાતા", amount: 500000, amountLabel: "₹5 લાખ પ્રતિ રૂમ" });
  });
  test("Mahavir donor proposals retain only the one crore renovation option", () => {
    expect(supportProjects[1].donors).toEqual([{ label: "રિનોવેશન અને આધુનિકીકરણ", amount: 10000000, amountLabel: "₹1 કરોડ" }]);
  });
  test("every proposal shows its own previously approved project photo", () => {
    const files = supportProjects.map(p => p.image?.split("/").pop());
    expect(files).toEqual(["proposed-student-hostel.webp", "Mahavir-Chhatralay-Rennovation.webp", "shree-ram-sarva-vidyalaya_Bus_Requirement.webp", "shree-janki-kanya-vidyalaya-Bus-Requirement.webp", "Praposed_AI_LABS.webp", "Sanskar-kendra-Jotana.webp", "Schollership_and_Devlopment_work.webp"]);
    expect(institutionalPhotos.length).toBe(6);
    expect(supportProjects[4].institution).toBe("ડૉ. નટુભાઈ પી. પટેલ પોલિટેકનિક");
  });
  test.each(supportProjects)("project enquiry uses support number and exact title: $title", project => {
    const url = new URL(projectInquiryHref(project.title));
    expect(url.pathname).toBe("/919081388831");
    expect(url.searchParams.get("text")).toBe(`નમસ્તે, હું અમૃત મહોત્સવ 2026ના વિકાસ સંકલ્પોમાં સહયોગ આપવા ઇચ્છું છું. કૃપા કરીને મને વધુ માહિતી આપશો.\n\nપ્રોજેક્ટ - ${project.title}.`);
  });
});

describe("Custom enquiry validation", () => {
  test.each(["", "0", "-1", "abc", "1.5", "1e3", "Infinity", "9007199254740992", " ", "1,000"])("reject invalid or unsafe amount %j", amount => {
    const result = customInquiryHref({ amount, category: supportContent.generalCategory });
    expect(result.href).toBeUndefined();
    expect(result.error).toBeDefined();
  });
  test("positive whole rupees use Indian formatting and default category", () => {
    const url = new URL(customInquiryHref({ amount: "1234567", category: supportContent.generalCategory }).href);
    expect(url.pathname).toBe("/919081388831");
    expect(url.searchParams.get("text")).toContain("₹12,34,567");
    expect(url.searchParams.get("text")).toContain("સામાન્ય શૈક્ષણિક સહયોગ");
  });
  test("each project is an accepted enquiry category", () => {
    for (const project of supportProjects) {
      expect(new URL(customInquiryHref({ amount: "1", category: project.title }).href).searchParams.get("text")).toContain(project.title);
    }
  });
  test("reject unconfigured categories and project titles", () => {
    expect(customInquiryHref({ amount: "100", category: "Unknown" }).href).toBeUndefined();
    expect(projectInquiryHref("Industry 4.0 Lab")).toBeUndefined();
  });
});