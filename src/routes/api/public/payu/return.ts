import { createFileRoute } from "@tanstack/react-router";
import { responseHashString, resolvePayuMode, safeEqualHex, sha512Hex } from "@/lib/payu-hash";
import { callbackOrderMismatches, shouldProcessPayuReturn, verifiedPayuPayment } from "@/lib/payu-verification";
import { requestPayuVerification, safeErrorDetail } from "@/lib/payu-verify-request";

// PayU posts the donor's browser here (surl/furl). Status is trusted only after reverse-hash
// verification and a match against the stored transaction.
export const Route = createFileRoute("/api/public/payu/return")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const requestUrl = new URL(request.url);
        const origin = requestUrl.origin;
        const back = (txn?: string) => Response.redirect(`${origin}/donate/result${txn ? `?txn=${encodeURIComponent(txn)}` : ""}`, 303);

        if (Number(request.headers.get("content-length") ?? 0) > 32768) return back();
        let form: FormData;
        try { form = await request.formData(); } catch { return back(); }
        const get = (n: string) => { const v = form.get(n); return typeof v === "string" ? v : ""; };
        const txnid = get("txnid");
        if (!/^SJKM[0-9a-f]{24}$/.test(txnid)) return back();

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: row } = await supabaseAdmin.from("donations").select("txnid, amount, donor_name, donor_email, category, status, mode").eq("txnid", txnid).maybeSingle();
        if (!row || (row.mode !== "test" && row.mode !== "live")) return back();
        if (row.mode === "live" && resolvePayuMode("live", requestUrl) !== "live") return back(txnid);

        const key = row.mode === "live" ? process.env["PAYU_LIVE_KEY"] : process.env["PAYU_TEST_KEY"];
        const salt = row.mode === "live" ? process.env["PAYU_LIVE_SALT"] : process.env["PAYU_TEST_SALT"];
        if (!key || !salt) return back(txnid);

        const status = get("status");
        const fields = { key, txnid, amount: get("amount"), productinfo: get("productinfo"), firstname: get("firstname"), email: get("email"),
          udf1: get("udf1"), udf2: get("udf2"), udf3: get("udf3"), udf4: get("udf4"), udf5: get("udf5"), status, additional_charges: get("additional_charges") || undefined };
        const expected = await sha512Hex(responseHashString(fields, salt));
        const order = { ...row, amount: Number(row.amount) };
        const mismatches = callbackOrderMismatches({ ...fields, key: get("key") }, order, key);
        const hashMatches = safeEqualHex(get("hash"), expected);
        if (!hashMatches || mismatches.length) {
          console.log(JSON.stringify({ scope: "payu_return", order_ref: (await sha512Hex(txnid)).slice(0, 16), stage: hashMatches ? "order_match" : "signature", category: hashMatches ? "order_mismatch" : "hash_mismatch", fields: mismatches.join(",") }));
          return back(txnid);
        }

        // A signed browser return alone never establishes success. Reconcile directly with PayU TEST.
        if (shouldProcessPayuReturn(row.status)) {
          let verified: ReturnType<typeof verifiedPayuPayment> = null;
          try {
            const result = await requestPayuVerification({ mode: row.mode, key, salt, txnid });
            if (result.ok) verified = verifiedPayuPayment(result.payload, order, get("mihpayid"));
            else console.log(JSON.stringify({ scope: "payu_return", stage: "verify_payment", category: "provider_http", http: result.http }));
          } catch (e) {
            // No provider body, key, salt or hash is ever logged. Keep pending.
            const detail = safeErrorDetail(e);
            console.log(JSON.stringify({ scope: "payu_return", stage: "verify_payment", category: "exception_detail", error: detail.name, message: detail.message }));
          }
          const now = new Date().toISOString();
          const { error } = await supabaseAdmin.from("donations").update({ status: verified ? "success" : "pending", payu_status: status,
            payu_mihpayid: verified?.id ?? (get("mihpayid") || null), payu_payment_mode: verified?.mode ?? null,
            verified_at: verified ? now : null, ...(verified ? { verification_source: "verify_payment" as const, ...(verified.paymentDate ? { payment_date: verified.paymentDate } : {}) } : {}), updated_at: now })
            .eq("txnid", txnid).neq("status", "success");
          if (error) console.error("PayU verified status could not be saved");
          else if (verified) {
            const { issueAndDeliverReceipt } = await import("@/lib/receipt-email.server");
            await issueAndDeliverReceipt(supabaseAdmin, txnid);
          }
        }
        return back(txnid);
      },
    },
  },
});
