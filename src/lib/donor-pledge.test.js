import { describe, expect, test } from "bun:test";
import { canPublishPledge, donorPledgeInput, updateDonorPledgeInput } from "./donor-pledge";

const base = { donorName: "રમેશ પટેલ", mobile: "98765 43210", address: "જોટાણા", publishConsent: true };
describe("donor pledge", () => {
  test("accepts Gujarati name and normalizes mobile; optional fields blank", () => {
    const r = donorPledgeInput.parse({ ...base, email: "", amount: "", message: "" });
    expect(r.mobile).toBe("919876543210"); expect(r.amount).toBeNull(); expect(r.email).toBeNull();
  });
  test("rejects invalid mobile, digits in name and bad amount", () => {
    expect(donorPledgeInput.safeParse({ ...base, mobile: "12345" }).success).toBe(false);
    expect(donorPledgeInput.safeParse({ ...base, donorName: "Ramesh 1" }).success).toBe(false);
    expect(donorPledgeInput.safeParse({ ...base, amount: "-5" }).success).toBe(false);
  });
  test("publication needs both donor consent and admin approval", () => {
    expect(canPublishPledge({ publish_consent: true, admin_publish_approved: false })).toBe(false);
    expect(canPublishPledge({ publish_consent: false, admin_publish_approved: true })).toBe(false);
    expect(canPublishPledge({ publish_consent: true, admin_publish_approved: true })).toBe(true);
  });
  test("admin update rejects unknown status", () => {
    expect(updateDonorPledgeInput.safeParse({ id: crypto.randomUUID(), status: "published", adminPublishApproved: true }).success).toBe(false);
  });
  test("server rechecks admin role and consent; pledges never touch leaderboard or payments", async () => {
    const src = await Bun.file(new URL("./donor-pledge.functions.ts", import.meta.url)).text();
    expect(src.match(/requireLeaderboardAdmin\(context\)/g)).toHaveLength(2);
    expect(src).toContain("!current.publish_consent");
    for (const t of ["leaderboard_donors", "donations", "donation_interests", "offline_collections"]) expect(src).not.toContain(`.from("${t}")`);
  });
});
