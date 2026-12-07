import { createServerFn } from "@tanstack/react-start";
import { getRequest, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { formatPayuAmount, getPayuPaymentEndpoint, PAYU_PRODUCT_INFO, newTxnId, requestHashString, resolvePayuMode, sha512Hex } from "./payu-hash";
import { donationInput } from "./donation-input";
import { canDownloadDonorReceipt } from "./receipt";
import { payuName } from "./payu-name";

export const getPayuCheckoutMode = createServerFn({ method: "GET" }).handler(async () => {
  const requestUrl = new URL(getRequest().url);
  return resolvePayuMode(process.env["PAYU_MODE"], requestUrl);
});

// Amount, mode, endpoint and hash are selected server-side. The merchant key is sent only in the PayU form.
export const initiateDonation = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => donationInput.parse(input))
  .handler(async ({ data }) => {
    const requestUrl = new URL(getRequest().url);
    const mode = resolvePayuMode(process.env["PAYU_MODE"], requestUrl);
    if (mode === "blocked") return { error: "mode_unavailable" as const };

    const key = mode === "live" ? process.env["PAYU_LIVE_KEY"] : process.env["PAYU_TEST_KEY"];
    const salt = mode === "live" ? process.env["PAYU_LIVE_SALT"] : process.env["PAYU_TEST_SALT"];
    if (!key || !salt) return { error: "not_configured" as const };

    if (!payuName(data.name)) return { error: "server" as const };
    const origin = requestUrl.origin;
    const txnid = newTxnId();
    const amount = formatPayuAmount(data.amount);
    const fields = { key, txnid, amount, productinfo: PAYU_PRODUCT_INFO, firstname: payuName(data.name) ?? "", email: data.email, phone: data.phone,
      udf1: data.category, surl: `${origin}/api/public/payu/return`, furl: `${origin}/api/public/payu/return` };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("donations").insert({
      txnid, amount: Number(amount), category: data.category, donor_name: data.name, money_donor_name: data.moneyDonorName || null, donor_email: data.email, donor_phone: data.phone, donor_address: data.address, mode,
    });
    if (error) { console.error("donation insert failed", error.message); return { error: "server" as const }; }

    const hash = await sha512Hex(requestHashString(fields, salt));
    if (mode === "live") {
      const { grantDonorReceiptAccess } = await import("./receipt-access.server");
      await grantDonorReceiptAccess(txnid, salt);
    }
    return { action: getPayuPaymentEndpoint(mode), mode, fields: { ...fields, hash } };
  });

// Returns only non-personal status details for the result page.
export const getDonationStatus = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ txnid: z.string().regex(/^SJKM[0-9a-f]{24}$/) }).parse(input))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("donations").select("status, amount, txnid, mode, verified_at").eq("txnid", data.txnid).maybeSingle();
    if (!row) return null;
    const { hasDonorReceiptAccess } = await import("./receipt-access.server");
    const verified = row.status === "success" && Boolean(row.verified_at);
    const receiptAvailable = canDownloadDonorReceipt(row, await hasDonorReceiptAccess(data.txnid));
    return { status: row.status, amount: Number(row.amount), txnid: row.txnid, mode: row.mode, verified, receiptAvailable };
  });
