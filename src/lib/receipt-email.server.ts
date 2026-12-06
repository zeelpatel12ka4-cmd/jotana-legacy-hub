// Receipt email provider abstraction. Disabled until an email domain/provider is set up for this project:
// no provider is wired, so every Live receipt is recorded as "not_configured" and can be resent later from admin.
import { receiptDeliveryDecision, type ReceiptData, type ReceiptDelivery } from "./receipt";

type Provider = { send: (r: ReceiptData) => Promise<boolean> };
function getProvider(): Provider | null {
  return null; // Wire a provider here once email sending is configured; never place credentials in code.
}

export function receiptEmailConfigured() { return getProvider() !== null; }

export async function deliverReceipt(r: ReceiptData): Promise<ReceiptDelivery> {
  const provider = getProvider();
  const decision = receiptDeliveryDecision(r.mode, provider !== null);
  if (decision !== "send" || !provider) return decision === "send" ? "not_configured" : decision;
  try { return (await provider.send(r)) ? "sent" : "failed"; } catch { return "failed"; }
}

type Admin = Awaited<typeof import("@/integrations/supabase/client.server")>["supabaseAdmin"];
// Idempotent: issues the receipt number (DB function) then attempts delivery once; never throws.
export async function issueAndDeliverReceipt(supabaseAdmin: Admin, txnid: string): Promise<string | null> {
  const { data: num, error } = await supabaseAdmin.rpc("issue_donation_receipt", { _txnid: txnid });
  if (error || !num) return null;
  const { data: row } = await supabaseAdmin.from("donations").select("receipt_number, receipt_issued_at, receipt_delivery_status, donor_name, donor_email, donor_phone, donor_address, category, amount, txnid, payu_mihpayid, payu_payment_mode, verified_at, mode").eq("txnid", txnid).maybeSingle();
  if (!row || row.receipt_delivery_status === "sent") return num;
  const status = await deliverReceipt({ ...row, receipt_number: num, amount: Number(row.amount) });
  await supabaseAdmin.from("donations").update({ receipt_delivery_status: status }).eq("txnid", txnid).neq("receipt_delivery_status", "sent");
  return num;
}
