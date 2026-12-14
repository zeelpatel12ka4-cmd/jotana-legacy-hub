import { describe, expect, test } from "bun:test";
import { analyzeImportRows, csvCell, csvToImportRows, leaderboardExportCsv, leaderboardTemplateCsv, parseCsv, summarizeImport } from "./leaderboard-csv";
import { importLeaderboardDonors, getPublicLeaderboard } from "./leaderboard.functions";
import { readFileSync } from "node:fs";

const H = "Donor Name,Address,Mobile Number,Total Amount\n";
const analyze = (body, existing = []) => analyzeImportRows(csvToImportRows(H + body), existing);

describe("leaderboard CSV import", () => {
  test("template has exact four columns with BOM", () => {
    expect(leaderboardTemplateCsv()).toBe("\uFEFFDonor Name,Address,Mobile Number,Total Amount\r\n");
  });
  test("Gujarati, quoted commas, blank mobile, leading-zero mobile and decimals", () => {
    const rows = analyze('ધવલ પટેલ,"જોટાણા, મહેસાણા",,1000.50\nરમેશ પટેલ,"Main ""Road"", Jotana",09876543210,250\n');
    expect(rows.map(r => r.status)).toEqual(["ready", "ready"]);
    expect(rows[0].normalized).toEqual({ donorName: "ધવલ પટેલ", address: "જોટાણા, મહેસાણા", mobile: null, amount: "1000.50" });
    expect(rows[1].address).toBe('Main "Road", Jotana');
    expect(rows[1].normalized.mobile).toBe("919876543210");
  });
  test("invalid amounts, missing fields and malformed rows are invalid", () => {
    const rows = analyze("A Donor,Addr,,0\nB Donor,Addr,,1.234\nC Donor,Addr,,abc\n,Addr,,10\nD Donor,,,10\nE Donor,Addr,,\nF,G\n");
    expect(rows.every(r => r.status === "invalid")).toBe(true);
  });
  test("empty CSV and header-only CSV are rejected", () => {
    expect(() => csvToImportRows("")).toThrow();
    expect(() => csvToImportRows(H)).toThrow();
    expect(() => csvToImportRows("Name,Address\n")).toThrow();
  });
  test("mobile already in DB and repeated in file are skipped", () => {
    const rows = analyze("New One,Addr,9876543210,10\nNew Two,Addr,+91 98765 43211,10\nNew Three,Addr,9876543211,10\n", [{ donor_name: "Someone", mobile: "919876543210" }]);
    expect(rows.map(r => r.status)).toEqual(["duplicate", "ready", "duplicate"]);
  });
  test("name-only matches need explicit review and are not counted until confirmed", () => {
    const rows = analyze("ધવલ  પટેલ,Addr,,10\nધવલ પટેલ,Other,9876543219,10\n", [{ donor_name: "ધવલ પટેલ", mobile: null }]);
    expect(rows.map(r => r.status)).toEqual(["review", "review"]);
    expect(summarizeImport(rows, new Set()).toImport).toBe(0);
    expect(summarizeImport(rows, new Set([2])).toImport).toBe(1);
  });
  test("parser keeps newline inside quotes", () => {
    expect(parseCsv('a,"x\ny",c\r\n')).toEqual([["a", "x\ny", "c"]]);
  });
});

describe("leaderboard CSV export", () => {
  test("exact columns, sorted by total desc, plain amounts, BOM", () => {
    const csv = leaderboardExportCsv([
      { donor_name: "Low", address: "A", mobile: null, total: 10 },
      { donor_name: "ઊંચા", address: "B, C", mobile: "919876543210", total: 5000.5 },
    ]);
    expect(csv.startsWith("\uFEFFRank,Donor Name,Address,Mobile Number,Current Total Amount\r\n")).toBe(true);
    expect(csv).toContain('1,ઊંચા,"B, C",919876543210,5000.50\r\n2,Low,A,,10.00');
    expect(csv).not.toContain("₹");
  });
  test("formula injection is neutralized without altering ordinary text", () => {
    for (const v of ["=HYPERLINK(1)", "+1", "-1", "@SUM(A1)"]) expect(csvCell(v).startsWith("'")).toBe(true);
    expect(csvCell("Jotana")).toBe("Jotana");
  });
});

describe("leaderboard CSV security", () => {
  test("import is admin protected and only inserts; never updates existing donors", () => {
    const src = readFileSync(new URL("./leaderboard.functions.ts", import.meta.url), "utf8");
    const block = src.slice(src.indexOf("export const importLeaderboardDonors"));
    expect(block).toContain("requireSupabaseAuth");
    expect(block).toContain("requireLeaderboardAdmin(context)");
    expect(block).not.toMatch(/\.update\(|\.upsert\(|add_leaderboard_donation/);
    expect(typeof importLeaderboardDonors).toBe("function");
  });
  test("public leaderboard never selects mobile", () => {
    const src = readFileSync(new URL("./leaderboard.functions.ts", import.meta.url), "utf8");
    const pub = src.slice(src.indexOf("getPublicLeaderboard"), src.indexOf("listLeaderboardDonors"));
    expect(pub).toContain('.select("donor_name, address, total, updated_at, created_at")');
    expect(pub).not.toContain("mobile");
    expect(typeof getPublicLeaderboard).toBe("function");
  });
});
