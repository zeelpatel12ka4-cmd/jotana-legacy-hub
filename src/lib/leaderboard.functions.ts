import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { setResponseHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import {
  addLeaderboardDonationInput,
  createLeaderboardDonorInput,
  deleteLeaderboardDonorInput,
  isUniqueViolation,
  parseAdminLeaderboardReceiptTracking,
  rankLeaderboard,
  setLeaderboardAmountInput,
  summarizeLeaderboard,
  updateLeaderboardDonorInput,
  updateLeaderboardReceiptStatusInput,
} from "./leaderboard";
import { analyzeImportRows, importLeaderboardInput } from "./leaderboard-csv";

type AdminContext = {
  userId: string;
  supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: unknown }> };
};

export async function requireLeaderboardAdmin(context: AdminContext) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (data !== true) throw new Error("Forbidden");
}

const adminFields = "id, donor_name, address, mobile, reference, total, donation_received_status, received_through, received_on, created_at, updated_at";

function adminDonorDto<T extends {
  total: number | string;
  donation_received_status: string;
  received_through: string | null;
  received_on: string | null;
}>(row: T) {
  return { ...row, ...parseAdminLeaderboardReceiptTracking(row), total: Number(row.total) };
}

export const getPublicLeaderboard = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const supabase = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const { data, error } = await supabase.from("donation_leaderboard_public")
    .select("donor_name, address, total, updated_at, created_at")
    .order("total", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(100000);
  if (error) throw new Error("Leaderboard unavailable");
  const rows = (data ?? []).flatMap(row => row.donor_name && row.address && row.total !== null && row.updated_at
    ? [{ donor_name: row.donor_name, address: row.address, total: row.total, updated_at: row.updated_at, created_at: row.created_at }]
    : []);
  return { donors: rankLeaderboard(rows).slice(0, 500), summary: summarizeLeaderboard(rows) };
});

export const listLeaderboardDonors = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireLeaderboardAdmin(context);
    setResponseHeader("Cache-Control", "no-store");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("leaderboard_donors").select(adminFields)
      .order("total", { ascending: false }).order("donor_name", { ascending: true }).order("address", { ascending: true }).limit(1000);
    if (error) throw new Error("Leaderboard records could not be loaded");
    return (data ?? []).map(adminDonorDto);
  });

export const createLeaderboardDonor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => createLeaderboardDonorInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireLeaderboardAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("leaderboard_donors").insert({
      donor_name: data.donorName,
      address: data.address,
      mobile: data.mobile,
      reference: data.reference,
      total: Number(data.amount),
      donation_received_status: data.donationReceivedStatus,
      received_through: data.receivedThrough,
      received_on: data.receivedOn,
      created_by: context.userId,
      updated_by: context.userId,
    }).select(adminFields).single();
    if (isUniqueViolation(error)) throw new Error("A donor with this mobile number already exists. Add the new amount to that donor instead.");
    if (error || !row) throw new Error("Donor could not be created");
    return adminDonorDto(row);
  });

export const addLeaderboardDonation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => addLeaderboardDonationInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireLeaderboardAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin.rpc("add_leaderboard_donation", { _donor_id: data.id, _amount: Number(data.amount) });
    if (error || !rows?.[0]) throw new Error("Donation could not be added. Check the donor and cumulative total.");
    const row = rows[0];
    await supabaseAdmin.from("leaderboard_donors").update({ updated_by: context.userId }).eq("id", data.id);
    return { ...row, total: Number(row.total) };
  });

export const updateLeaderboardDonor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => updateLeaderboardDonorInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireLeaderboardAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("leaderboard_donors").update({
      donor_name: data.donorName,
      address: data.address,
      reference: data.reference,
      updated_by: context.userId,
      updated_at: new Date().toISOString(),
    }).eq("id", data.id).select(adminFields).maybeSingle();
    if (error || !row) throw new Error("Donor details could not be updated");
    return adminDonorDto(row);
  });

export const updateLeaderboardReceiptStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => updateLeaderboardReceiptStatusInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireLeaderboardAdmin(context);
    setResponseHeader("Cache-Control", "no-store");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("leaderboard_donors").update({
      donation_received_status: data.donationReceivedStatus,
      received_through: data.receivedThrough,
      received_on: data.receivedOn,
      updated_by: context.userId,
      updated_at: new Date().toISOString(),
    }).eq("id", data.id).select(adminFields).maybeSingle();
    if (error || !row) throw new Error("Receipt status could not be updated");
    return adminDonorDto(row);
  });

export const setLeaderboardAmount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => setLeaderboardAmountInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireLeaderboardAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("leaderboard_donors").update({
      total: Number(data.amount),
      updated_by: context.userId,
      updated_at: new Date().toISOString(),
    }).eq("id", data.id).eq("total", Number(data.currentAmount)).select(adminFields).maybeSingle();
    if (error || !row) throw new Error("Amount could not be replaced. The donor total may have changed; refresh and try again.");
    return adminDonorDto(row);
  });

export const deleteLeaderboardDonor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => deleteLeaderboardDonorInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireLeaderboardAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("leaderboard_donors").delete().eq("id", data.id).select("id").maybeSingle();
    if (error || !row) throw new Error("Donor could not be deleted");
    return { ok: true };
  });

export const importLeaderboardDonors = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => importLeaderboardInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireLeaderboardAdmin(context);
    setResponseHeader("Cache-Control", "no-store");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing, error: readError } = await supabaseAdmin.from("leaderboard_donors").select("donor_name, mobile").limit(100000);
    if (readError) throw new Error("Existing donors could not be checked; nothing was imported – કંઈ આયાત થયું નથી");
    const analyzed = analyzeImportRows(data.rows, existing ?? []);
    const confirmed = new Set(data.confirmedNewRows);
    const toInsert = analyzed.filter(r => r.normalized && (r.status === "ready" || (r.status === "review" && confirmed.has(r.rowNumber))));
    if (toInsert.length !== data.expectedNewCount) {
      throw new Error("Leaderboard changed since the preview; nothing was imported. Upload the file again to re-check – ફરી અપલોડ કરો");
    }
    if (toInsert.length > 0) {
      const { error } = await supabaseAdmin.from("leaderboard_donors").insert(toInsert.map(r => ({
        donor_name: r.normalized!.donorName,
        address: r.normalized!.address,
        mobile: r.normalized!.mobile,
        total: Number(r.normalized!.amount),
        donation_received_status: r.normalized!.donationReceivedStatus,
        received_through: r.normalized!.receivedThrough,
        received_on: r.normalized!.receivedOn,
        created_by: context.userId,
        updated_by: context.userId,
      })));
      if (isUniqueViolation(error)) throw new Error("A mobile number was added by someone else meanwhile; nothing was imported. Upload again – કંઈ આયાત થયું નથી");
      if (error) throw new Error("Import failed; nothing was imported – આયાત નિષ્ફળ, કંઈ ઉમેરાયું નથી");
    }
    const skipped = analyzed.filter(r => !toInsert.includes(r)).map(r => ({
      rowNumber: r.rowNumber, donorName: r.donorName, address: r.address, mobile: r.mobile, amount: r.amount,
      reason: r.status === "review" ? `${r.reason} (excluded by admin)` : r.reason,
      donationReceivedStatus: r.donationReceivedStatus,
      receivedThrough: r.receivedThrough,
      receivedOn: r.receivedOn,
    }));
    return { inserted: toInsert.length, skipped };
  });
