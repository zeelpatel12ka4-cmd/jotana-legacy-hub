import { describe, expect, test } from "bun:test";
import { addLeaderboardDonationInput, createLeaderboardDonorInput, formatLeaderboardInr, isUniqueViolation, normalizeLeaderboardMobile, rankLeaderboard } from "./leaderboard";
import { requireLeaderboardAdmin } from "./leaderboard.functions";

const validDonor = { donorName: " ધવલ પટેલ ", address: " જોટાણા ", mobile: "+91 98765 43210", amount: "1000.50" };

describe("leaderboard validation and privacy", () => {
  test("normalizes Indian mobile numbers and rejects invalid numbers", () => {
    expect(normalizeLeaderboardMobile("+91 98765 43210")).toBe("919876543210");
    expect(normalizeLeaderboardMobile("9876543210")).toBe("919876543210");
    for (const mobile of ["1234567890", "987654321", "+1 9876543210", "98abc43210"]) expect(normalizeLeaderboardMobile(mobile)).toBeNull();
  });
  test("trims donor fields and stores only normalized mobile", () => {
    expect(createLeaderboardDonorInput.parse(validDonor)).toEqual({ donorName: "ધવલ પટેલ", address: "જોટાણા", mobile: "919876543210", amount: "1000.50" });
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
  test("sorts descending and gives deterministic serial ranks for ties", () => {
    const rows = [
      { donor_name: "Z", address: "Jotana", total: 100 },
      { donor_name: "A", address: "Jotana", total: "500" },
      { donor_name: "A", address: "Kadi", total: "500" },
      { donor_name: "B", address: "Jotana", total: 500 },
    ];
    expect(rankLeaderboard(rows)).toEqual([
      { rank: 1, donorName: "A", address: "Jotana", total: 500 },
      { rank: 2, donorName: "A", address: "Kadi", total: 500 },
      { rank: 3, donorName: "B", address: "Jotana", total: 500 },
      { rank: 4, donorName: "Z", address: "Jotana", total: 100 },
    ]);
  });
  test("public DTO excludes mobile, internal IDs and admin metadata", () => {
    const ranked = rankLeaderboard([{ donor_name: "Donor", address: "Jotana", total: 10 }]);
    expect(Object.keys(ranked[0])).toEqual(["donorName", "address", "total", "rank"]);
    expect(JSON.stringify(ranked)).not.toContain("mobile");
  });
  test("returns an empty list without inventing donors", () => expect(rankLeaderboard([])).toEqual([]));
  test("formats INR with Indian grouping and at most two decimals", () => {
    expect(formatLeaderboardInr(1234567.5)).toBe("₹12,34,567.50");
    expect(formatLeaderboardInr(1000)).toBe("₹1,000");
  });
});
