import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { assertAdmin, collectionActionInput, followUpUpdateInput, recordCollectionInput, summarizeCollections, summarizeInterests, summarizeOnline } from "./admin-donations";
import { duplicatePayuIdProblem, manualVerificationInput, manualVerificationProblem } from "./manual-verification";

type Ctx = { supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: unknown }> }; userId: string };
async function requireAdmin(context: Ctx) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  assertAdmin(data);
}

// Lets the designated verified account claim the first admin role; the database enforces the email check.
export const claimInitialAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("claim_initial_admin");
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    return { claimed: data === true, isAdmin: isAdmin === true };
  });

export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [online, interests, collections] = await Promise.all([
      supabaseAdmin.from("donations").select("txnid, amount, category, donor_name, donor_email, donor_phone, status, mode, payu_mihpayid, payu_payment_mode, verified_at, receipt_number, receipt_issued_at, receipt_delivery_status, receipt_download_requested_at")
        .order("created_at", { ascending: false }).limit(500),
      supabaseAdmin.from("donation_interests").select("id, donor_name, donor_phone, donor_email, category, expected_amount, preferred_method, city, message, follow_up_status, created_at")
        .order("created_at", { ascending: false }).limit(500),
      supabaseAdmin.from("offline_collections").select("id, interest_id, amount, collected_on, mode, reference, notes, status, recorded_by_email, verified_at, reversed_at, reversal_reason, created_at")
        .order("collected_on", { ascending: false }).limit(2000),
    ]);
    if (online.error || interests.error || collections.error) throw new Error("Could not load records");
    const onlineRows = online.data.map(r => ({ ...r, amount: Number(r.amount) }));
    const collectionRows = collections.data.map(c => ({ ...c, amount: Number(c.amount) }));
    const interestRows = interests.data.map(r => {
      const own = collectionRows.filter(c => c.interest_id === r.id);
      return { ...r, expected_amount: Number(r.expected_amount), collections: own, collection: summarizeCollections(Number(r.expected_amount), own) };
    });
    const offlineSummary = summarizeCollections(interestRows.reduce((t, r) => t + r.expected_amount, 0), collectionRows);
    // Outstanding/excess must be per-interest sums, not derived from the grand totals.
    offlineSummary.outstanding = interestRows.reduce((t, r) => t + r.collection.outstanding, 0);
    offlineSummary.excess = interestRows.reduce((t, r) => t + r.collection.excess, 0);
    return { online: onlineRows, onlineSummary: summarizeOnline(onlineRows), interests: interestRows, interestSummary: summarizeInterests(interestRows), offlineSummary };
  });

export const updateInterestStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => followUpUpdateInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("donation_interests")
      .update({ follow_up_status: data.status, updated_at: new Date().toISOString() }).eq("id", data.id);
    if (error) throw new Error("Update failed");
    return { ok: true };
  });

export const recordOfflineCollection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => recordCollectionInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = typeof context.claims?.email === "string" ? context.claims.email : null;
    const { error } = await supabaseAdmin.from("offline_collections").insert({
      interest_id: data.interestId, amount: data.amount, collected_on: data.collectedOn, mode: data.mode,
      reference: data.reference, notes: data.notes, recorded_by: context.userId, recorded_by_email: email,
    });
    if (error) throw new Error("Collection could not be recorded");
    return { ok: true };
  });

export const actOnOfflineCollection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => collectionActionInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const now = new Date().toISOString();
    const q = supabaseAdmin.from("offline_collections");
    const { data: rows, error } = data.action === "verify"
      ? await q.update({ status: "verified", verified_by: context.userId, verified_at: now, updated_at: now }).eq("id", data.id).eq("status", "pending").select("id")
      : await q.update({ status: "reversed", reversed_by: context.userId, reversed_at: now, reversal_reason: data.reason, updated_at: now }).eq("id", data.id).neq("status", "reversed").select("id");
    if (error || !rows?.length) throw new Error("Action failed");
    return { ok: true };
  });

const txnInput = z.object({ txnid: z.string().regex(/^SJKM[0-9a-f]{24}$/) });
export const recheckDonationWithPayu = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => txnInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { setResponseHeader } = await import("@tanstack/react-start/server");
    setResponseHeader("Cache-Control", "no-store");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { recheckPendingLivePayment } = await import("./payu-recheck.server");
    const { data: row, error } = await supabaseAdmin.from("donations")
      .select("txnid, amount, donor_name, donor_email, category, status, mode, payu_mihpayid")
      .eq("txnid", data.txnid).maybeSingle();
    if (error || !row) return { verified: false, message: "Donation could not be loaded. No record was changed." };
    return recheckPendingLivePayment({ ...row, amount: Number(row.amount) }, {
      key: process.env["PAYU_LIVE_KEY"], salt: process.env["PAYU_LIVE_SALT"],
      save: async (verified, previousPayuId) => {
        const now = new Date().toISOString();
        const update = supabaseAdmin.from("donations").update({
          status: "success", verified_at: now, verification_source: "verify_payment", updated_at: now, payu_status: "success",
          payu_mihpayid: verified.id, payu_payment_mode: verified.mode,
          ...(verified.paymentDate ? { payment_date: verified.paymentDate } : {}),
        });
        const guarded = update.eq("txnid", row.txnid).eq("mode", "live").in("status", ["initiated", "pending"]);
        const { data: saved, error: saveError } = await (previousPayuId === null ? guarded.is("payu_mihpayid", null) : guarded.eq("payu_mihpayid", previousPayuId)).select("txnid");
        if (saveError) throw new Error("Verified update unavailable");
        return Boolean(saved?.length);
      },
      receipt: async () => {
        const { issueAndDeliverReceipt } = await import("./receipt-email.server");
        return issueAndDeliverReceipt(supabaseAdmin, row.txnid);
      },
    });
  });

// Issues (idempotently) and returns a verified donation's receipt data; also re-attempts delivery when asked.
export const getDonationReceipt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => txnInput.extend({ resend: z.boolean().optional() }).parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { issueAndDeliverReceipt, deliverReceipt } = await import("./receipt-email.server");
    const num = await issueAndDeliverReceipt(supabaseAdmin, data.txnid);
    if (!num) throw new Error("Receipt is available only for PayU-verified successful donations");
    const { data: row } = await supabaseAdmin.from("donations").select("receipt_number, receipt_issued_at, receipt_delivery_status, donor_name, money_donor_name, payment_date, donor_email, donor_phone, donor_address, category, amount, txnid, payu_mihpayid, payu_payment_mode, verified_at, mode").eq("txnid", data.txnid).single();
    if (!row) throw new Error("Not found");
    const receipt = { ...row, receipt_number: num, amount: Number(row.amount) };
    let delivery = row.receipt_delivery_status;
    const { receiptEmailConfigured } = await import("./receipt-email.server");
    if (data.resend && receiptEmailConfigured()) {
      delivery = await deliverReceipt(receipt);
      await supabaseAdmin.from("donations").update({ receipt_delivery_status: delivery }).eq("txnid", data.txnid);
    }
    return { ...receipt, receipt_delivery_status: delivery, email_configured: receiptEmailConfigured() };
  });

// Explicit admin attestation from the PayU dashboard for an initiated/pending LIVE order. Not a PayU callback.
export const manuallyVerifyFromPayuDashboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => manualVerificationInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { setResponseHeader } = await import("@tanstack/react-start/server");
    setResponseHeader("Cache-Control", "no-store");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("donations").select("txnid, amount, status, mode, payu_mihpayid").eq("txnid", data.txnid).maybeSingle();
    if (error || !row) return { verified: false, message: "Donation could not be loaded. No record was changed." };
    const problem = manualVerificationProblem({ ...row, amount: Number(row.amount) }, data, new Date().toISOString().slice(0, 10));
    if (problem) return { verified: false, message: `${problem} No record was changed.` };
    const { data: clash } = await supabaseAdmin.from("donations").select("txnid").eq("payu_mihpayid", data.mihpayid).neq("txnid", data.txnid).limit(1).maybeSingle();
    const duplicate = duplicatePayuIdProblem(clash?.txnid, data.txnid);
    if (duplicate) return { verified: false, message: `${duplicate} No record was changed.` };
    const now = new Date().toISOString();
    const email = typeof context.claims?.email === "string" ? context.claims.email : null;
    const fields = {
      status: "success", verified_at: now, verification_source: "manual_admin", updated_at: now, payu_status: "success",
      payu_mihpayid: data.mihpayid, payment_date: data.paymentDate,
      manual_verified_by: context.userId, manual_verified_by_email: email, manual_verification_note: data.note,
    };
    // Columns manual_verified_* arrive with the pending migration; cast until types are regenerated.
    const guarded = supabaseAdmin.from("donations").update(fields as never)
      .eq("txnid", row.txnid).eq("mode", "live").in("status", ["initiated", "pending"]);
    const { data: saved, error: saveError } = await (row.payu_mihpayid ? guarded.eq("payu_mihpayid", row.payu_mihpayid) : guarded.is("payu_mihpayid", null)).select("txnid");
    if (saveError) return { verified: false, message: "Manual verification could not be saved (database update required or unavailable). No record was changed." };
    if (!saved?.length) return { verified: false, message: "The record changed meanwhile. Refresh the dashboard. No record was changed." };
    try {
      const { issueAndDeliverReceipt } = await import("./receipt-email.server");
      const num = await issueAndDeliverReceipt(supabaseAdmin, row.txnid);
      return { verified: true, message: num ? `Manually verified. Receipt ${num} issued.` : "Manually verified. Receipt issuance unavailable; use Generate / View Receipt." };
    } catch { return { verified: true, message: "Manually verified. Receipt issuance unavailable; use Generate / View Receipt." }; }
  });
