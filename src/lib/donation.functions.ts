import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { PAYU_PRODUCT_INFO, PAYU_TEST_ENDPOINT, newTxnId, requestHashString, sha512Hex } from "./payu-hash";
import { donationInput } from "./donation-input";

// Starts a Test Mode PayU transaction. Amount and hash are fixed server-side.
export const initiateDonation = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => donationInput.parse(input))
  .handler(async ({ data }) => {
    const key = process.env["PAYU_TEST_KEY"];
    const salt = process.env["PAYU_TEST_SALT"];
    if (!key || !salt) return { error: "not_configured" as const };

    const origin = new URL(getRequest().url).origin;
    const txnid = newTxnId();
    const amount = `${Number(data.amount)}.00`;
    const fields = { key, txnid, amount, productinfo: PAYU_PRODUCT_INFO, firstname: data.name, email: data.email, phone: data.phone,
      udf1: data.category, surl: `${origin}/api/public/payu/return`, furl: `${origin}/api/public/payu/return` };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("donations").insert({
      txnid, amount: Number(amount), category: data.category, donor_name: data.name, donor_email: data.email, donor_phone: data.phone, mode: "test",
    });
    if (error) { console.error("donation insert failed", error.message); return { error: "server" as const }; }

    const hash = await sha512Hex(requestHashString(fields, salt));
    return { action: PAYU_TEST_ENDPOINT, fields: { ...fields, hash } };
  });

// Returns only non-personal status details for the result page.
export const getDonationStatus = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ txnid: z.string().regex(/^SJKM[0-9a-f]{24}$/) }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("donations").select("status, amount, txnid").eq("txnid", data.txnid).maybeSingle();
    return row ? { status: row.status, amount: Number(row.amount), txnid: row.txnid } : null;
  });
