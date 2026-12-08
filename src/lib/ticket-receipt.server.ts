import { canRegenerateReceipt } from "./support-ticket";

type Admin = Awaited<typeof import("@/integrations/supabase/client.server")>["supabaseAdmin"];
// Issues (idempotently) and returns donor-safe receipt data only for a LIVE, successful, verified donation; email omitted.
export async function eligibleReceipt(db: Admin, txnid: string) {
  const { data: d } = await db.from("donations").select("status, verified_at, mode").eq("txnid", txnid).maybeSingle();
  if (!d || !canRegenerateReceipt(d)) return null;
  const { data: number, error } = await db.rpc("issue_donation_receipt", { _txnid: txnid });
  if (error || !number) return null;
  const { data: row } = await db.from("donations")
    .select("receipt_number, receipt_issued_at, donor_name, money_donor_name, payment_date, donor_address, donor_phone, category, amount, txnid, payu_mihpayid, payu_payment_mode, offline_payment_method, offline_payment_reference, verified_at, mode")
    .eq("txnid", txnid).eq("status", "success").eq("mode", "live").not("verified_at", "is", null).maybeSingle();
  if (!row?.receipt_number) return null;
  return { ...row, receipt_number: row.receipt_number, amount: Number(row.amount) };
}
