import { describe, expect, test } from "bun:test";
import { addLeaderboardDonationInput, createLeaderboardDonorInput, formatLeaderboardInr, formatLeaderboardUpdatedAt, isUniqueViolation, normalizeLeaderboardMobile, matchesLeaderboardSearch, rankLeaderboard, setLeaderboardAmountInput, sliceLeaderboard, summarizeLeaderboard, updateLeaderboardDonorInput, updateLeaderboardReceiptStatusInput } from "./leaderboard";
import { requireLeaderboardAdmin } from "./leaderboard.functions";

const validDonor = { donorName: " ધવલ પટેલ ", address: " જોટાણા ", mobile: "+91 98765 43210", amount: "1000.50" };

describe("leaderboard validation and privacy", () => {
  test("normalizes Indian mobile numbers and rejects invalid numbers", () => {
    expect(normalizeLeaderboardMobile("+91 98765 43210")).toBe("919876543210");
    expect(normalizeLeaderboardMobile("9876543210")).toBe("919876543210");
    for (const mobile of ["1234567890", "987654321", "+1 9876543210", "98abc43210"]) expect(normalizeLeaderboardMobile(mobile)).toBeNull();
  });
  test("trims donor fields and stores only normalized mobile", () => {
    expect(createLeaderboardDonorInput.parse(validDonor)).toEqual({ donorName: "ધવલ પટેલ", address: "જોટાણા", mobile: "919876543210", reference: null, amount: "1000.50", donationReceivedStatus: "pending", receivedThrough: null, receivedOn: null });
  });
  test("accepts empty, whitespace, null and omitted mobile as missing", () => {
    for (const mobile of ["", "   ", null, undefined]) {
      expect(createLeaderboardDonorInput.parse({ ...validDonor, mobile }).mobile).toBeNull();
    }
  });
  test("supplied variants normalize to the same unique mobile", () => {
    for (const mobile of ["9876543210", "+91 98765 43210", "919876543210"]) {
      expect(createLeaderboardDonorInput.parse({ ...validDonor, mobile }).mobile).toBe("919876543210");
    }
  });
  test("saves and edits a trimmed optional reference", () => {
    expect(createLeaderboardDonorInput.parse({ ...validDonor, reference: "  શ્રી રમેશભાઈ  " }).reference).toBe("શ્રી રમેશભાઈ");
    expect(updateLeaderboardDonorInput.parse({ id: crypto.randomUUID(), donorName: "ધવલ પટેલ", address: "જોટાણા", reference: "  Village committee  " }).reference).toBe("Village committee");
  });
  test("blank, null and omitted references remain valid for new and existing records", () => {
    for (const reference of ["", "   ", null, undefined]) {
      expect(createLeaderboardDonorInput.parse({ ...validDonor, reference }).reference).toBeNull();
      expect(updateLeaderboardDonorInput.parse({ id: crypto.randomUUID(), donorName: "ધવલ પટેલ", address: "જોટાણા", reference }).reference).toBeNull();
    }
    expect(createLeaderboardDonorInput.parse(validDonor).reference).toBeNull();
  });
  test("new and existing donors default to pending with null method and date", () => {
    expect(createLeaderboardDonorInput.parse(validDonor)).toMatchObject({ donationReceivedStatus: "pending", receivedThrough: null, receivedOn: null });
    expect(updateLeaderboardReceiptStatusInput.parse({ id: crypto.randomUUID() })).toMatchObject({ donationReceivedStatus: "pending", receivedThrough: null, receivedOn: null });
  });
  test("received donations require a supported method and a valid date-only value", () => {
    const received = { ...validDonor, donationReceivedStatus: "received", receivedThrough: "offline", receivedOn: "2028-02-29" };
    expect(createLeaderboardDonorInput.parse(received)).toMatchObject({ donationReceivedStatus: "received", receivedThrough: "offline", receivedOn: "2028-02-29" });
    for (const update of [
      { receivedThrough: null },
      { receivedOn: null },
      { receivedThrough: "cash" },
      { receivedOn: "2026-02-29" },
      { receivedOn: "2026-12-18T10:00:00Z" },
      { receivedOn: "18-12-2026" },
    ]) expect(createLeaderboardDonorInput.safeParse({ ...received, ...update }).success).toBe(false);
  });
  test("pending donations reject rather than retain a method or date", () => {
    for (const update of [{ receivedThrough: "online" }, { receivedOn: "2026-12-18" }]) {
      expect(createLeaderboardDonorInput.safeParse({ ...validDonor, ...update }).success).toBe(false);
      expect(updateLeaderboardReceiptStatusInput.safeParse({ id: crypto.randomUUID(), ...update }).success).toBe(false);
    }
  });
  test("direct correction requires confirmation and positive INR with at most two decimals", () => {
    const input = { id: crypto.randomUUID(), amount: "75000", currentAmount: "50000.00", confirmed: true };
    expect(setLeaderboardAmountInput.parse(input).amount).toBe("75000");
    expect(setLeaderboardAmountInput.safeParse({ ...input, confirmed: false }).success).toBe(false);
    expect(setLeaderboardAmountInput.safeParse({ ...input, confirmed: undefined }).success).toBe(false);
    for (const amount of ["0", "-1", "1.234", "NaN", "1e3", "1000000000000"]) {
      expect(setLeaderboardAmountInput.safeParse({ ...input, amount }).success).toBe(false);
    }
    expect(setLeaderboardAmountInput.parse({ ...input, amount: "0.01" }).amount).toBe("0.01");
  });
  test("rejects zero, negative, NaN, excess precision and overflow", () => {
    for (const amount of ["0", "-1", "NaN", "1.234", "1000000000000", "1e3", "Infinity"]) expect(addLeaderboardDonationInput.safeParse({ id: crypto.randomUUID(), amount }).success).toBe(false);
    expect(addLeaderboardDonationInput.parse({ id: crypto.randomUUID(), amount: "0.01" }).amount).toBe("0.01");
    expect(addLeaderboardDonationInput.parse({ id: crypto.randomUUID(), amount: "999999999999.99" }).amount).toBe("999999999999.99");
  });
  test("requires name, address and a valid UUID", () => {
    for (const update of [{ donorName: " " }, { address: "" }, { mobile: "123" }]) expect(createLeaderboardDonorInput.safeParse({ ...validDonor, ...update }).success).toBe(false);
    expect(addLeaderboardDonationInput.safeParse({ id: "not-an-id", amount: "1" }).success).toBe(false);
  });
  test("recognizes duplicate-mobile database errors", () => {
    expect(isUniqueViolation({ code: "23505" })).toBe(true);
    expect(isUniqueViolation({ code: "42P01" })).toBe(false);
  });
  test("every admin operation requires an exact admin role", async () => {
    for (const data of [false, null, "true", 1]) await expect(requireLeaderboardAdmin({ userId: "test", supabase: { rpc: async () => ({ data }) } })).rejects.toThrow("Forbidden");
    await requireLeaderboardAdmin({ userId: "test", supabase: { rpc: async (fn, args) => {
      expect(fn).toBe("has_role");
      expect(args).toEqual({ _user_id: "test", _role: "admin" });
      return { data: true };
    } } });
  });
  test("leaderboard data access never references existing financial records", async () => {
    const source = await Bun.file(new URL("./leaderboard.functions.ts", import.meta.url)).text();
    for (const table of ["donations", "donation_interests", "offline_collections", "support_tickets"]) expect(source).not.toContain(`.from(\"${table}\")`);
  });
});

describe("leaderboard ranking", () => {
  test("replacing 50000 with 75000 changes rank without adding the old amount", () => {
    const corrected = setLeaderboardAmountInput.parse({ id: crypto.randomUUID(), amount: "75000", currentAmount: "50000", confirmed: true });
    const rows = [{ donor_name: "First", address: "Jotana", total: 60000 }, { donor_name: "Corrected", address: "Kadi", total: 50000 }];
    expect(rankLeaderboard(rows)[0].donorName).toBe("First");
    rows[1].total = Number(corrected.amount);
    expect(rankLeaderboard(rows)[0]).toEqual({ rank: 1, donorName: "Corrected", address: "Kadi", total: 75000 });
  });
  test("equal amounts keep original entry order, never alphabetical", () => {
    const rows = [
      { donor_name: "Z", address: "Jotana", total: 100, created_at: "2026-01-01T00:00:00Z" },
      { donor_name: "B", address: "Jotana", total: 500, created_at: "2026-01-02T00:00:00Z" },
      { donor_name: "A", address: "Kadi", total: "500", created_at: "2026-01-03T00:00:00Z" },
      { donor_name: "C", address: "Jotana", total: 500, created_at: "2026-01-01T00:00:00Z" },
    ];
    expect(rankLeaderboard(rows).map(r => r.donorName)).toEqual(["C", "B", "A", "Z"]);
    expect(rankLeaderboard(rows).map(r => r.rank)).toEqual([1, 2, 3, 4]);
  });
  test("equal amounts and timestamps keep input order", () => {
    const rows = [{ donor_name: "Y", address: "a", total: 5 }, { donor_name: "X", address: "a", total: 5 }];
    expect(rankLeaderboard(rows).map(r => r.donorName)).toEqual(["Y", "X"]);
  });
  test("top 3, next 12 and rest are disjoint and cover every donor once", () => {
    const donors = Array.from({ length: 41 }, (_, i) => ({ rank: i + 1 }));
    const { top, next, rest } = sliceLeaderboard(donors);
    expect([top.length, next.length, rest.length]).toEqual([3, 12, 26]);
    expect(next[0].rank).toBe(4); expect(next[11].rank).toBe(15); expect(rest[0].rank).toBe(16);
    expect(new Set([...top, ...next, ...rest].map(d => d.rank)).size).toBe(41);
  });
  test("search matches Gujarati name or address", () => {
    const d = { donorName: "રમેશ પટેલ", address: "જોટાણા" };
    expect(matchesLeaderboardSearch(d, "રમેશ")).toBe(true);
    expect(matchesLeaderboardSearch(d, "જોટા")).toBe(true);
    expect(matchesLeaderboardSearch(d, "કડી")).toBe(false);
  });
  test("public DTO and query exclude reference, mobile, internal IDs and admin metadata", async () => {
    const ranked = rankLeaderboard([{ donor_name: "Donor", address: "Jotana", total: 10, reference: "Private referrer" }]);
    expect(Object.keys(ranked[0])).toEqual(["donorName", "address", "total", "rank"]);
    expect(JSON.stringify(ranked)).not.toContain("mobile");
    expect(JSON.stringify(ranked)).not.toContain("Private referrer");
    expect(JSON.stringify(ranked)).not.toContain("reference");
    const source = await Bun.file(new URL("./leaderboard.functions.ts", import.meta.url)).text();
    expect(source).toContain('.from("donation_leaderboard_public")\n    .select("donor_name, address, total, updated_at, created_at")');
    expect(source).toContain('const adminFields = "id, donor_name, address, mobile, reference, total, donation_received_status, received_through, received_on, created_at, updated_at"');
    expect(source.match(/reference: data\.reference/g)).toHaveLength(2);
  });
  test("returns an empty list without inventing donors", () => expect(rankLeaderboard([])).toEqual([]));
  test("formats INR with Indian grouping and at most two decimals", () => {
    expect(formatLeaderboardInr(1234567.5)).toBe("₹12,34,567.50");
    expect(formatLeaderboardInr(1000)).toBe("₹1,000");
  });
});

describe("leaderboard summary", () => {
  const rows = [
    { donor_name: "A", address: "Jotana", total: "1000.50", updated_at: "2026-12-10T08:00:00.000Z", mobile: "919876543210" },
    { donor_name: "B", address: "Kadi", total: 250.25, updated_at: "2026-12-12T18:30:00.000Z", mobile: "919123456780" },
    { donor_name: "C", address: "Jotana", total: 100, updated_at: "2026-12-11T12:00:00.000Z", mobile: null },
  ];

  test("counts every current manually maintained donor record", () => {
    expect(summarizeLeaderboard(rows).donorCount).toBe(3);
  });

  test("sums cumulative donor totals with Indian currency formatting", () => {
    const summary = summarizeLeaderboard(rows);
    expect(summary.totalAmount).toBe(1350.75);
    expect(formatLeaderboardInr(summary.totalAmount)).toBe("₹1,350.75");
  });

  test("uses the latest record update and formats it in Asia/Kolkata", () => {
    const summary = summarizeLeaderboard(rows);
    expect(summary.lastUpdated).toBe("2026-12-12T18:30:00.000Z");
    expect(formatLeaderboardUpdatedAt(summary.lastUpdated)).toBe("13 Dec 2026");
  });

  test("shows zero donors, zero INR and an em dash for an empty leaderboard", () => {
    const summary = summarizeLeaderboard([]);
    expect(summary).toEqual({ donorCount: 0, totalAmount: 0, lastUpdated: null });
    expect(formatLeaderboardInr(summary.totalAmount)).toBe("₹0");
    expect(formatLeaderboardUpdatedAt(summary.lastUpdated)).toBe("—");
  });

  test("summary output never leaks mobile numbers or private record fields", () => {
    const summary = summarizeLeaderboard(rows);
    expect(Object.keys(summary)).toEqual(["donorCount", "totalAmount", "lastUpdated"]);
    expect(JSON.stringify(summary)).not.toContain("mobile");
    expect(JSON.stringify(summary)).not.toContain("919876543210");
    expect(JSON.stringify(summary)).not.toContain("donor_name");
  });
});
