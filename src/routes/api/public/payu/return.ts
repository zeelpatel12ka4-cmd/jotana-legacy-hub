import { createFileRoute } from "@tanstack/react-router";
import { PAYU_PRODUCT_INFO, responseHashString, safeEqualHex, sha512Hex } from "@/lib/payu-hash";

// PayU posts the donor's browser here (surl/furl). Status is trusted only after reverse-hash
// verification and a match against the stored transaction.
export const Route = createFileRoute("/api/public/payu/return")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const back = (txn?: string) => Response.redirect(`${origin}/donate/result${txn ? `?txn=${encodeURIComponent(txn)}` : ""}`, 303);
        const key = process.env["PAYU_TEST_KEY"];
        const salt = process.env["PAYU_TEST_SALT"];
        if (!key || !salt) return back();

        let form: FormData;
        try { form = await request.formData(); } catch { return back(); }
        const get = (n: string) => { const v = form.get(n); return typeof v === "string" ? v : ""; };
        const txnid = get("txnid");
        if (!/^SJKM[0-9a-f]{24}$/.test(txnid)) return back();

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: row } = await supabaseAdmin.from("donations").select("amount, donor_name, donor_email, status").eq("txnid", txnid).maybeSingle();
        if (!row) return back();

        const status = get("status");
        const fields = { key, txnid, amount: get("amount"), productinfo: get("productinfo"), firstname: get("firstname"), email: get("email"),
          udf1: get("udf1"), udf2: get("udf2"), udf3: get("udf3"), udf4: get("udf4"), udf5: get("udf5"), status, additional_charges: get("additional_charges") || undefined };
        const expected = await sha512Hex(responseHashString(fields, salt));
        const matchesStored = get("key") === key && Number(fields.amount) === Number(row.amount) && fields.productinfo === PAYU_PRODUCT_INFO
          && fields.firstname === row.donor_name && fields.email === row.donor_email;
        if (!safeEqualHex(get("hash"), expected) || !matchesStored) {
          console.error("PayU return rejected: hash or field mismatch", txnid);
          return back(txnid);
        }

        // Idempotent: never downgrade a verified success.
        if (row.status !== "success") {
          const next = status === "success" ? "success" : status === "failure" ? "failure" : "pending";
          await supabaseAdmin.from("donations").update({ status: next, payu_status: status, payu_mihpayid: get("mihpayid") || null,
            payu_payment_mode: get("mode") || null, verified_at: new Date().toISOString(), updated_at: new Date().toISOString() })
            .eq("txnid", txnid).neq("status", "success");
        }
        return back(txnid);
      },
    },
  },
});
