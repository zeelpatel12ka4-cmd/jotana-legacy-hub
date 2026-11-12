import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin, collectionActionInput, followUpUpdateInput, recordCollectionInput, summarizeCollections, summarizeInterests, summarizeOnline } from "./admin-donations";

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
      supabaseAdmin.from("donations").select("txnid, amount, category, donor_name, donor_email, donor_phone, status, mode, payu_mihpayid, payu_payment_mode, verified_at")
        .eq("status", "success").order("verified_at", { ascending: false }).limit(500),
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
