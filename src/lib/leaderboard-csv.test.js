import { describe, expect, test } from "bun:test";
import { analyzeImportRows, csvCell, csvToImportRows, leaderboardExportCsv, leaderboardTemplateCsv, parseCsv, summarizeImport } from "./leaderboard-csv";
import { importLeaderboardDonors, getPublicLeaderboard } from "./leaderboard.functions";
import { readFileSync } from "node:fs";

const H = "Donor Name,Address,Mobile Number,Total Amount\n";
const XH = "Donor Name,Address,Mobile Number,Total Amount,Donation Received Status,Received Through,Date Received\n";
const analyze = (body, existing = []) => analyzeImportRows(csvToImportRows(H + body), existing);

describe("leaderboard CSV import", () => {
  test("template has the original four columns plus three internal tracking columns with BOM", () => {
    expect(leaderboardTemplateCsv()).toBe("\uFEFFDonor Name,Address,Mobile Number,Total Amount,Donation Received Status,Received Through,Date Received\r\n");
  });
  test("Gujarati, quoted commas, blank mobile, leading-zero mobile and decimals", () => {
    const rows = analyze('ધવલ પટેલ,"જોટાણા, મહેસાણા",,1000.50\nરમેશ પટેલ,"Main ""Road"", Jotana",09876543210,250\n');
    expect(rows.map(r => r.status)).toEqual(["ready", "ready"]);
    expect(rows[0].normalized).toEqual({ donorName: "ધવલ પટેલ", address: "જોટાણા, મહેસાણા", mobile: null, amount: "1000.50", donationReceivedStatus: "pending", receivedThrough: null, receivedOn: null });
    expect(rows[1].address).toBe('Main "Road", Jotana');
    expect(rows[1].normalized.mobile).toBe("919876543210");
  });
  test("original four-column imports remain compatible and conservatively default to pending", () => {
    const rows = analyze("Legacy Donor,Jotana,,100\n");
    expect(rows[0].status).toBe("ready");
    expect(rows[0].normalized).toMatchObject({ donationReceivedStatus: "pending", receivedThrough: null, receivedOn: null });
  });
  test("extended CSV parses received and pending rows without changing insert-only semantics", () => {
    const rows = analyzeImportRows(csvToImportRows(XH + "Received Donor,Jotana,,100,received,cheque,2026-12-18\nPending Donor,Kadi,,200,pending,,\n"), []);
    expect(rows.map(r => r.status)).toEqual(["ready", "ready"]);
    expect(rows[0].normalized).toMatchObject({ donationReceivedStatus: "received", receivedThrough: "cheque", receivedOn: "2026-12-18" });
    expect(rows[1].normalized).toMatchObject({ donationReceivedStatus: "pending", receivedThrough: null, receivedOn: null });
  });
  test("extended CSV rejects invalid tracking combinations and dates", () => {
    const rows = analyzeImportRows(csvToImportRows(XH + [
      "A Donor,A,,10,received,,2026-12-18",
      "B Donor,B,,10,received,online,",
      "C Donor,C,,10,pending,offline,",
      "D Donor,D,,10,pending,,2026-12-18",
      "E Donor,E,,10,yes,online,2026-12-18",
      "F Donor,F,,10,received,cash,2026-12-18",
      "G Donor,G,,10,received,online,2026-02-29",
      "H Donor,H,,10,received,online,2026-12-18T00:00:00Z",
    ].join("\n") + "\n"), []);
    expect(rows.every(r => r.status === "invalid")).toBe(true);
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
      { donor_name: "Low", address: "A", mobile: null, total: 10, donation_received_status: "pending", received_through: null, received_on: null },
      { donor_name: "ઊંચા", address: "B, C", mobile: "919876543210", total: 5000.5, donation_received_status: "received", received_through: "online", received_on: "2026-12-18" },
    ]);
    expect(csv.startsWith("\uFEFFRank,Donor Name,Address,Mobile Number,Current Total Amount,Donation Received Status,Received Through,Date Received\r\n")).toBe(true);
    expect(csv).toContain('1,ઊંચા,"B, C",919876543210,5000.50,received,online,2026-12-18\r\n2,Low,A,,10.00,pending,,');
    expect(csv).not.toContain("₹");
  });
  test("formula injection is neutralized without altering ordinary text", () => {
    for (const v of ["=HYPERLINK(1)", "+1", "-1", "@SUM(A1)"]) expect(csvCell(v).startsWith("'")).toBe(true);
    expect(csvCell("Jotana")).toBe("Jotana");
    const csv = leaderboardExportCsv([{ donor_name: "=HYPERLINK(1)", address: "+unsafe", mobile: null, total: 10 }]);
    expect(csv).toContain("'=HYPERLINK(1),'+unsafe");
    expect(csv).toContain(",pending,,\r\n");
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
    for (const field of ["donation_received_status", "received_through", "received_on", "donationReceivedStatus", "receivedThrough", "receivedOn"]) expect(pub).not.toContain(field);
    expect(typeof getPublicLeaderboard).toBe("function");
  });
});
