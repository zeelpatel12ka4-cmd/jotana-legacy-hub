import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { canDownloadDonorReceipt } from "./receipt";

export const getDonorReceipt = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ txnid: z.string().regex(/^SJKM[0-9a-f]{24}$/) }).parse(input))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { hasDonorReceiptAccess } = await import("./receipt-access.server");
    // Reject before any privileged query; a transaction ID alone is never authorization.
    if (!await hasDonorReceiptAccess(data.txnid)) throw new Error("Receipt unavailable in this browser. Please contact the organisation.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: eligibility } = await supabaseAdmin.from("donations").select("status, verified_at, mode").eq("txnid", data.txnid).maybeSingle();
    if (!eligibility || !canDownloadDonorReceipt(eligibility, true)) throw new Error("Receipt is available only for verified LIVE payments.");
    const { data: number, error } = await supabaseAdmin.rpc("issue_donation_receipt", { _txnid: data.txnid });
    if (error || !number) throw new Error("Receipt could not be prepared. Please try again later.");
    const { data: row } = await supabaseAdmin.from("donations")
      .select("receipt_number, receipt_issued_at, donor_name, money_donor_name, payment_date, donor_address, donor_phone, category, amount, txnid, payu_mihpayid, payu_payment_mode, offline_payment_method, offline_payment_reference, verified_at, mode")
      .eq("txnid", data.txnid).eq("status", "success").eq("mode", "live").not("verified_at", "is", null).maybeSingle();
    if (!row || !row.receipt_number) throw new Error("Receipt unavailable.");
    return { ...row, receipt_number: row.receipt_number, amount: Number(row.amount) };
  });