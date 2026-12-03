import { z } from "zod";
import { responseHashString, resolvePayuMode, safeEqualHex, sha512Hex } from "./payu-hash";
import { getPayuVerificationEndpoint, matchesCallbackOrder, verifiedPayuPayment, verifyPaymentHashString, type StoredOrder } from "./payu-verification";

const MAX_BODY_BYTES = 32768;
const field = z.string().max(255);
const charge = z.string().regex(/^\d+(\.\d{1,2})?$/).max(20).optional();
const notification = z.object({
  txnid: z.string().regex(/^SJKM[0-9a-f]{24}$/),
  key: field.min(1), hash: z.string().regex(/^[0-9a-fA-F]{128}$/),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/).max(20),
  productinfo: field, firstname: field, email: field,
  status: z.string().min(1).max(32), mihpayid: z.string().min(1).max(64),
  udf1: field.default(""), udf2: field.default(""), udf3: field.default(""),
  udf4: field.default(""), udf5: field.default(""),
  additional_charges: charge, additionalCharges: charge,
  // Split settlements are not used by this checkout; never silently accept a different hash format.
  splitInfo: z.literal("").optional(),
}).refine(v => !v.additional_charges || !v.additionalCharges || v.additional_charges === v.additionalCharges);

type Order = StoredOrder & { status: string; verified_at: string | null };
type Verified = NonNullable<ReturnType<typeof verifiedPayuPayment>>;
export type WebhookDependencies = {
  load: (txnid: string) => Promise<Order | null>;
  credentials: (mode: "test" | "live") => { key: string | undefined; salt: string | undefined };
  fetch: typeof fetch;
  save: (txnid: string, verified: Verified | null, providerStatus: string) => Promise<void>;
  receipt: (txnid: string) => Promise<string | null>;
};

async function readNotification(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "application/x-www-form-urlencoded") return { error: 415 as const };
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return { error: 413 as const };
  const reader = request.body?.getReader();
  if (!reader) return { error: 400 as const };
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) { await reader.cancel(); return { error: 413 as const }; }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const params = new URLSearchParams(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  const fields: Record<string, string> = {};
  for (const [key, value] of params) {
    if (Object.hasOwn(fields, key)) return { error: 400 as const };
    Object.defineProperty(fields, key, { value, enumerable: true });
  }
  const parsed = notification.safeParse(fields);
  return parsed.success ? { data: parsed.data } : { error: 400 as const };
}

// Generic responses only: no donor fields, hashes, credentials or provider response bodies.
export async function handlePayuWebhook(request: Request, deps: WebhookDependencies): Promise<Response> {
  const reply = (status: number) => new Response(status === 200 ? "OK" : "Notification not accepted", {
    status, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain" },
  });
  try {
    const parsed = await readNotification(request);
    if ("error" in parsed) return reply(parsed.error);
    const event = parsed.data;
    const row = await deps.load(event.txnid);
    if (!row || (row.mode !== "test" && row.mode !== "live")) return reply(400);
    if (row.mode === "live" && resolvePayuMode("live", new URL(request.url)) !== "live") return reply(403);
    // Stored transaction mode, not current PAYU_MODE, selects credentials and verification endpoint.
    const { key, salt } = deps.credentials(row.mode);
    if (!key || !salt) return reply(503);
    const fields = { ...event, additional_charges: event.additional_charges ?? event.additionalCharges };
    const expected = await sha512Hex(responseHashString(fields, salt));
    if (!safeEqualHex(event.hash, expected) || !matchesCallbackOrder(event, row, key)) return reply(401);

    const hash = await sha512Hex(verifyPaymentHashString(key, row.txnid, salt));
    const response = await deps.fetch(getPayuVerificationEndpoint(row.mode), {
      method: "POST", redirect: "manual", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ key, command: "verify_payment", var1: row.txnid, hash }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return reply(503);
    const verified = verifiedPayuPayment(await response.json(), row, event.mihpayid);
    // Unsigned failures never reach here. Even signed failures/unknowns stay pending unless
    // independent verification proves captured success; success is never downgraded.
    if (row.status !== "success") await deps.save(row.txnid, verified, event.status);
    if (verified && !await deps.receipt(row.txnid)) return reply(503);
    // Ask PayU to retry a success notification that could not yet be independently confirmed.
    return reply(!verified && event.status === "success" ? 503 : 200);
  } catch { return reply(503); }
}

export async function receivePayuWebhook(request: Request): Promise<Response> {
  // A private lookup is needed to select the stored mode; no write occurs until authenticity is checked.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return handlePayuWebhook(request, {
    credentials: mode => ({
      key: mode === "live" ? process.env["PAYU_LIVE_KEY"] : process.env["PAYU_TEST_KEY"],
      salt: mode === "live" ? process.env["PAYU_LIVE_SALT"] : process.env["PAYU_TEST_SALT"],
    }),
    fetch,
    load: async txnid => {
      const { data, error } = await supabaseAdmin.from("donations")
        .select("txnid, amount, donor_name, donor_email, category, status, mode, verified_at").eq("txnid", txnid).maybeSingle();
      if (error) throw new Error("Webhook lookup unavailable");
      return data ? { ...data, amount: Number(data.amount) } : null;
    },
    save: async (txnid, verified, providerStatus) => {
      const now = new Date().toISOString();
      const { error } = await supabaseAdmin.from("donations").update({
        status: verified ? "success" : "pending", payu_status: providerStatus,
        ...(verified ? { payu_mihpayid: verified.id, payu_payment_mode: verified.mode, verified_at: now } : {}),
        updated_at: now,
      }).eq("txnid", txnid).neq("status", "success");
      if (error) throw new Error("Webhook update unavailable");
    },
    receipt: async txnid => {
      const { issueAndDeliverReceipt } = await import("./receipt-email.server");
      return issueAndDeliverReceipt(supabaseAdmin, txnid);
    },
  });
}