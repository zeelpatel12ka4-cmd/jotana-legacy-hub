import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin } from "./admin-donations";
import { canRegenerateReceipt, donationLookupInput, duplicatePayuMessage, manualDonationInput, supportTicketInput, ticketUpdateInput } from "./support-ticket";
import { newTxnId } from "./payu-hash";

type Ctx = { supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: unknown }> }; userId: string };
async function requireAdmin(context: Ctx) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  assertAdmin(data);
}

// Public: records a ticket only. It never reads, creates or changes donation records and returns only the ticket number.
export const submitSupportTicket = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => supportTicketInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("support_tickets").insert({
      donor_name: data.name, donor_phone: data.phone, donor_email: data.email, problem_type: data.problemType,
      reference: data.reference, description: data.description,
    }).select("ticket_number").single();
    if (error || !row) throw new Error("Ticket could not be submitted");
    return { ticketNumber: row.ticket_number };
  });

export const listSupportTickets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("support_tickets")
      .select("id, ticket_number, donor_name, donor_phone, donor_email, problem_type, reference, description, status, admin_notes, created_at, updated_at")
      .order("created_at", { ascending: false }).limit(500);
    if (error) throw new Error("Could not load tickets");
    return data;
  });

export const updateSupportTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => ticketUpdateInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("support_tickets")
      .update({ status: data.status, admin_notes: data.adminNotes, updated_by: context.userId, updated_at: new Date().toISOString() }).eq("id", data.id);
    if (error) throw new Error("Ticket could not be updated");
    return { ok: true };
  });

// Finds an existing donation by transaction ID or PayU ID so the admin can regenerate its receipt.
export const findDonationForTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => donationLookupInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const col = /^SJKM[0-9a-f]{24}$/.test(data.reference) ? "txnid" : "payu_mihpayid";
    const { data: row, error } = await supabaseAdmin.from("donations")
      .select("txnid, amount, donor_name, donor_phone, status, mode, verified_at, receipt_number, payu_mihpayid, verification_source")
      .eq(col, data.reference).maybeSingle();
    if (error) throw new Error("Lookup failed");
    if (!row) return null;
    return { ...row, amount: Number(row.amount), eligible: canRegenerateReceipt(row) };
  });

// Admin attests PayU was checked manually; creates one LIVE record marked manual_admin, then issues the receipt idempotently.
export const createManualDonation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => manualDonationInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin.from("donations").select("txnid").eq("payu_mihpayid", data.payuId).maybeSingle();
    const dup = duplicatePayuMessage(existing);
    if (dup) throw new Error(dup);
    const now = new Date().toISOString();
    const txnid = newTxnId();
    const email = typeof context.claims?.email === "string" ? context.claims.email : null;
    const { error } = await supabaseAdmin.from("donations").insert({
      txnid, amount: data.amount, category: data.category, donor_name: data.name, money_donor_name: data.moneyDonorName,
      donor_email: data.email, donor_phone: data.phone, donor_address: data.address, status: "success", mode: "live",
      payu_mihpayid: data.payuId, payment_date: data.paymentDate, verified_at: now, verification_source: "manual_admin",
      manual_created_by: context.userId, manual_created_by_email: email, manual_created_at: now,
    });
    // The unique PayU ID index blocks a concurrent duplicate even if the check above raced.
    if (error) throw new Error(error.code === "23505" ? "This PayU ID is already recorded on another donation." : "Manual record could not be created");
    const { issueAndDeliverReceipt } = await import("./receipt-email.server");
    const receiptNumber = await issueAndDeliverReceipt(supabaseAdmin, txnid);
    return { txnid, receiptNumber };
  });
