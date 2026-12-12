import { describe, expect, test } from "bun:test";
import { registrationSchema, toRow, alumniListInput, alumniCsv } from "./alumni.schema";
import { insertRegistration, requireAlumniAdmin } from "./alumni.server";
import { clampTransform, coverScale, POSTER_W, POSTER_H, PHOTO, layoutFittedText, NAME_AREA, VILLAGE_AREA } from "./poster";
import opening from "../assets/portrait-opening.json";

const valid = { full_name: " ધવલ પટેલ ", village: " Jotana ", mobile: "9876543210", study_from: "2000", study_to: "2005" };
describe("source registration semantics", () => {
  test("preserves Gujarati and required fields, trims values, keeps optional fields blank", () => {
    expect(toRow(registrationSchema.parse(valid))).toEqual({ full_name: "ધવલ પટેલ", village: "Jotana", mobile: "9876543210", study_from: 2000, study_to: 2005, email: null, current_address: null });
  });
  for (const key of ["full_name", "village", "mobile", "study_from", "study_to"]) test(`requires ${key}`, () => expect(registrationSchema.safeParse({ ...valid, [key]: "" }).success).toBe(false));
  test("keeps original length limits", () => {
    for (const [key, length] of [["full_name", 81], ["village", 61], ["email", 256], ["current_address", 501]]) expect(registrationSchema.safeParse({ ...valid, [key]: "x".repeat(length) }).success).toBe(false);
  });
  test("requires Indian ten-digit mobile and valid optional email", () => {
    for (const mobile of ["1234567890", "+919876543210", "987654321", "98765abc10"]) expect(registrationSchema.safeParse({ ...valid, mobile }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...valid, email: "bad-email" }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...valid, email: "demo@example.com" }).success).toBe(true);
  });
  test("keeps years within 1952–2026 and ordered", () => {
    for (const update of [{ study_from: 1951 }, { study_to: 2027 }, { study_to: 1999 }]) expect(registrationSchema.safeParse({ ...valid, ...update }).success).toBe(false);
  });
  test("never persists photo or legacy category/consent", () => {
    const parsed = registrationSchema.parse({ ...valid, photo: "private-photo", consent: true, poster_category: "teacher" });
    expect(Object.keys(toRow(parsed))).toEqual(["full_name", "village", "mobile", "study_from", "study_to", "email", "current_address"]);
  });
  test("validates before insert", async () => {
    let calls = 0;
    await expect(insertRegistration({ ...valid, mobile: "invalid" }, () => { calls++; return Promise.resolve({ error: null }); })).rejects.toThrow();
    expect(calls).toBe(0);
  });
  test("server rejects a filled spam trap before any insert", async () => {
    let calls = 0;
    await expect(insertRegistration({ ...valid, website: "https://spam.example" }, () => { calls++; return Promise.resolve({ error: null }); })).rejects.toThrow();
    expect(calls).toBe(0);
  });
  test("empty or omitted spam trap accepts people and never persists the trap", () => {
    for (const input of [valid, { ...valid, website: "" }]) {
      expect(registrationSchema.safeParse(input).success).toBe(true);
      expect(toRow(registrationSchema.parse(input))).not.toHaveProperty("website");
    }
  });
  test("one insert succeeds; normalized-mobile uniqueness rejects without update", async () => {
    const stored = new Set(); let calls = 0;
    const insert = async row => { calls++; if (stored.has(row.mobile)) return { error: { code: "23505" } }; stored.add(row.mobile); return { error: null }; };
    expect(await insertRegistration(valid, insert)).toEqual({ status: "created" });
    expect(await insertRegistration({ ...valid, mobile: " 9876543210 " }, insert)).toEqual({ status: "duplicate" });
    expect(stored.size).toBe(1); expect(calls).toBe(2);
  });
  test("unavailable storage returns safe error for download fallback", async () => expect(await insertRegistration(valid, async () => ({ error: { code: "42P01" } }))).toEqual({ status: "error" }));
  test("admin role must be exactly true", async () => {
    for (const data of [false, null, "true", 1]) await expect(requireAlumniAdmin({ userId: "mock", supabase: { rpc: async () => ({ data }) } })).rejects.toThrow("Forbidden");
    await requireAlumniAdmin({ userId: "mock", supabase: { rpc: async (fn, args) => { expect(fn).toBe("has_role"); expect(args).toEqual({ _user_id: "mock", _role: "admin" }); return { data: true }; } } });
  });
  test("search rejects query injection and pagination is bounded", () => {
    expect(alumniListInput.safeParse({ search: "a%,mobile.eq.1" }).success).toBe(false);
    expect(alumniListInput.safeParse({ page: 0 }).success).toBe(false);
    expect(alumniListInput.parse({ search: "ધવલ" }).page).toBe(1);
  });
  test("CSV preserves Gujarati and escapes spreadsheet formulas", () => {
    const csv = alumniCsv([{ ...toRow(registrationSchema.parse(valid)), current_address: '=HYPERLINK("bad")', created_at: "2026-12-12" }]);
    expect(csv).toContain("ધવલ પટેલ"); expect(csv).toContain('"\'=HYPERLINK(""bad"")"');
  });
});
describe("approved poster geometry", () => {
  test("preserves master dimensions and measured portrait opening", () => { expect([POSTER_W, POSTER_H]).toEqual([1755, 1920]); expect(opening.top).toBe(180); expect(opening.top + opening.rows.length).toBe(761); });
  test("drag/zoom/crop never exposes gaps", () => {
    for (const [w,h] of [[600,1000],[1200,600]]) for (const zoom of [1,2,4]) for (const direction of [-1,1]) {
      const tr=clampTransform(w,h,{zoom,x:direction*10000,y:direction*10000}); const scale=coverScale(w,h)*tr.zoom;
      const left=PHOTO.cx-w*scale/2+tr.x, top=PHOTO.cy-h*scale/2+tr.y;
      for (const [i,row] of opening.rows.entries()) { expect(left).toBeLessThanOrEqual(row[0]); expect(left+w*scale).toBeGreaterThanOrEqual(row[1]); expect(top).toBeLessThanOrEqual(opening.top+i); expect(top+h*scale).toBeGreaterThanOrEqual(opening.top+i); }
    }
  });
  test("long Gujarati and English names fit the original text areas", () => {
    for (const text of ["ધવલ પટેલ", "ધવલ રમેશભાઈ પટેલ", "A Very Long Alumni Family Name"]) for (const area of [NAME_AREA,VILLAGE_AREA]) {
      const layout=layoutFittedText(text,area,(value,size,spacing)=>({width:Array.from(value).length*size*.6+Math.max(0,value.length-1)*spacing,ascent:size*.9,descent:size*.2}));
      for (const line of layout.lines) expect(line.width*layout.scaleX).toBeLessThanOrEqual(area.right-area.left+.001);
    }
  });
});
