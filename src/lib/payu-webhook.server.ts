import { z } from "zod";
import { responseHashString, resolvePayuMode, safeEqualHex, sha512Hex } from "./payu-hash";
import { callbackOrderMismatches, verifiedPayuPayment, type StoredOrder } from "./payu-verification";
import { checkWebhookSourceIp, resolveIpPolicy, webhookSourceIp, type IpPolicy } from "./payu-webhook-ip";
import { platformFetch, requestPayuVerification, safeErrorDetail } from "./payu-verify-request";
import { payuPaymentDate } from "./payu-payment-date";

const MAX_BODY_BYTES = 32768;
const field = z.string().max(255);
const charge = z.string().regex(/^\d+(\.\d{1,2})?$/).max(20).optional();
const notification = z.object({
  txnid: z.string().regex(/^SJKM[0-9a-f]{24}$/),
  key: field.min(1), hash: z.string().regex(/^[0-9a-fA-F]{128}$/),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/).max(20),
  productinfo: field, firstname: field, email: field,
  status: z.string().min(1).max(32), mihpayid: z.string().regex(/^[1-9]\d*$/).max(64),
  // Not part of the reverse hash; trusted only together with a valid hash and an allowlisted PayU source address.
  unmappedstatus: z.string().max(32).optional(), mode: z.string().max(32).optional(),
  addedon: z.string().optional().catch(undefined),
  udf1: field.default(""), udf2: field.default(""), udf3: field.default(""),
  udf4: field.default(""), udf5: field.default(""),
  additional_charges: charge, additionalCharges: charge,
  // Split settlements are not used by this checkout; never silently accept a different hash format.
  splitInfo: z.literal("").optional(),
}).refine(v => !v.additional_charges || !v.additionalCharges || v.additional_charges === v.additionalCharges);

type Order = StoredOrder & { status: string; verified_at: string | null; payu_mihpayid?: string | null };
export type VerificationSource = "webhook_signed_captured" | "verify_payment";
type Verified = NonNullable<ReturnType<typeof verifiedPayuPayment>>;
export type WebhookDependencies = {
  load: (txnid: string) => Promise<Order | null>;
  credentials: (mode: "test" | "live") => { key: string | undefined; salt: string | undefined };
  fetch: (input: string, init: RequestInit) => Promise<Response>;
  save: (txnid: string, verified: Verified | null, providerStatus: string, source: VerificationSource | null, previous: Order) => Promise<boolean>;
  receipt: (txnid: string) => Promise<string | null>;
  log?: (entry: Record<string, string | number | boolean>) => void;
  /** Source-IP allowlist: "observe" logs decisions only; "enforce" rejects non-PayU sources with 403. */
  ipPolicy?: IpPolicy;
};

// Privacy-safe diagnostics: correlation, one-way order reference and mismatched field names; never payloads or donor contact.
const defaultLog = (entry: Record<string, string | number | boolean>) => console.log(JSON.stringify({ scope: "payu_webhook", ...entry }));

async function readNotification(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "application/x-www-form-urlencoded") return { error: 415 as const, category: "content_type" };
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return { error: 413 as const, category: "too_large" };
  const reader = request.body?.getReader();
  if (!reader) return { error: 400 as const, category: "empty_body" };
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) { await reader.cancel(); return { error: 413 as const, category: "too_large" }; }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const params = new URLSearchParams(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  const fields: Record<string, string> = {};
  for (const [key, value] of params) {
    if (Object.hasOwn(fields, key)) return { error: 400 as const, category: "duplicate_field" };
    Object.defineProperty(fields, key, { value, enumerable: true });
  }
  const parsed = notification.safeParse(fields);
  // Field names only (never values) identify schema failures.
  return parsed.success ? { data: parsed.data } : { error: 400 as const, category: `invalid:${[...new Set(parsed.error.issues.map(i => i.path.join(".") || "body"))].join(",").slice(0, 120)}` };
}

// Generic responses only: no donor fields, hashes, credentials or provider response bodies.
export async function handlePayuWebhook(request: Request, deps: WebhookDependencies): Promise<Response> {
  const cid = crypto.randomUUID();
  const log = deps.log ?? defaultLog;
  let orderRef = "";
  let stage = "parse";
  const reply = (status: number, category = "ok") => { log({ cid, order_ref: orderRef, stage, category, status }); return new Response(status === 200 ? "OK" : "Notification not accepted", {
    status, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain", "X-Correlation-Id": cid },
  }); };
  const policy = deps.ipPolicy ?? "observe";
  const ip = webhookSourceIp(request);
  // Reason only: the source address itself is never logged.
  const ipGate = (mode: "test" | "live" | "any") => {
    const decision = checkWebhookSourceIp(ip, mode);
    log({ cid, stage: "source_ip", category: decision.reason, mode, policy });
    return decision.allowed || policy !== "enforce";
  };
  try {
    stage = "source_ip";
    if (!ipGate("any")) return reply(403, "source_ip_denied");
    stage = "parse";
    const parsed = await readNotification(request);
    if ("error" in parsed) return reply(parsed.error, parsed.category);
    const event = parsed.data;
    orderRef = (await sha512Hex(event.txnid)).slice(0, 16);
    stage = "load";
    const row = await deps.load(event.txnid);
    if (!row || (row.mode !== "test" && row.mode !== "live")) return reply(400, "unknown_order");
    if (row.mode === "live" && resolvePayuMode("live", new URL(request.url)) !== "live") return reply(403, "host_not_allowed");
    // Stored transaction mode selects the list: LIVE orders accept only production IPs, TEST only test IPs.
    stage = "source_ip";
    if (!ipGate(row.mode)) return reply(403, "source_ip_denied");
    stage = "credentials";
    // Stored transaction mode, not current PAYU_MODE, selects credentials and verification endpoint.
    const { key, salt } = deps.credentials(row.mode);
    if (!key || !salt) return reply(503, "credentials_missing");
    stage = "signature";
    const fields = { ...event, additional_charges: event.additional_charges ?? event.additionalCharges };
    const expected = await sha512Hex(responseHashString(fields, salt));
    if (!safeEqualHex(event.hash, expected)) return reply(401, "hash_mismatch");
    log({ cid, order_ref: orderRef, stage, category: "accepted" });
    stage = "order_match";
    const mismatches = callbackOrderMismatches(event, row, key);
    if (mismatches.length) {
      log({ cid, order_ref: orderRef, stage, category: "mismatched_fields", fields: mismatches.join(",") });
      return reply(401, "order_mismatch");
    }

    // The persisted verification is authoritative: redelivery retries receipt issuance, not PayU verification.
    // Never rewrite a settled payment or adopt a conflicting callback provider ID.
    if (row.status === "success") {
      if (!row.verified_at || row.payu_mihpayid !== event.mihpayid) return reply(503, "settled_order_conflict");
      if (event.status === "success") {
        stage = "receipt";
        if (!await deps.receipt(row.txnid)) return reply(503, "receipt_failed");
      }
      return reply(200, "already_verified");
    }

    // Authenticated server-to-server capture: valid salted reverse hash (status is signed), stored order/amount/key
    // match, PayU source address on the stored mode's allowlist, and captured state. This is recorded without the
    // outbound verify_payment call; anything less falls back to independent verification below.
    let verified: Verified | null = null;
    let source: VerificationSource | null = null;
    const fromPayu = checkWebhookSourceIp(ip, row.mode).allowed;
    if (event.status === "success" && event.unmappedstatus === "captured" && fromPayu
      && (!row.payu_mihpayid || row.payu_mihpayid === event.mihpayid)) {
      const paymentDate = payuPaymentDate(event.addedon);
      verified = { id: event.mihpayid, mode: event.mode ?? null, ...(paymentDate ? { paymentDate } : {}) };
      source = "webhook_signed_captured";
      log({ cid, stage: "signed_capture", category: "accepted" });
    } else {
      log({ cid, order_ref: orderRef, stage: "signed_capture", category: !fromPayu ? "source_untrusted" : event.status !== "success" || event.unmappedstatus !== "captured" ? "not_captured_success" : "provider_id_conflict" });
      stage = "verify_payment";
      // Single verification per delivery: no in-handler sleep or re-query; PayU redelivers unconfirmed successes.
      const result = await requestPayuVerification({ mode: row.mode, key, salt, txnid: row.txnid, fetcher: deps.fetch });
      if (!result.ok) log({ cid, stage, category: "provider_http", http: result.http });
      else {
        verified = verifiedPayuPayment(result.payload, row, event.mihpayid);
        if (verified) source = "verify_payment";
        else log({ cid, stage, category: "not_verified" });
      }
    }
    stage = "save";
    // Unsigned failures never reach here. Even signed failures/unknowns stay pending unless
    // independent verification proves captured success; success is never downgraded.
    if (!await deps.save(row.txnid, verified, verified ? "success" : event.status, source, row)) return reply(503, "concurrent_state_change");
    stage = "receipt";
    if (verified && !await deps.receipt(row.txnid)) return reply(503, "receipt_failed");
    // Ask PayU to retry a success notification that could not yet be independently confirmed.
    if (!verified && event.status === "success") { stage = "verify_payment"; return reply(503, "success_unconfirmed"); }
    return reply(200, verified ? "verified" : "kept_pending");
  } catch (e) {
    const detail = safeErrorDetail(e);
    log({ cid, stage, category: "exception_detail", error: detail.name, message: detail.message });
    return reply(503, `exception:${detail.name}`);
  }
}

export async function receivePayuWebhook(request: Request): Promise<Response> {
  // A private lookup is needed to select the stored mode; no write occurs until authenticity is checked.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return handlePayuWebhook(request, {
    credentials: mode => ({
      key: mode === "live" ? process.env["PAYU_LIVE_KEY"] : process.env["PAYU_TEST_KEY"],
      salt: mode === "live" ? process.env["PAYU_LIVE_SALT"] : process.env["PAYU_TEST_SALT"],
    }),
    fetch: platformFetch,
    ipPolicy: resolveIpPolicy(process.env["PAYU_WEBHOOK_IP_ALLOWLIST"]),
    load: async txnid => {
      const { data, error } = await supabaseAdmin.from("donations")
        .select("txnid, amount, donor_name, donor_email, category, status, mode, verified_at, payu_mihpayid").eq("txnid", txnid).maybeSingle();
      if (error) throw new Error("Webhook lookup unavailable");
      return data ? { ...data, amount: Number(data.amount) } : null;
    },
    save: async (txnid, verified, providerStatus, source, previous) => {
      const now = new Date().toISOString();
      const update = supabaseAdmin.from("donations").update({
        status: verified ? "success" : "pending", payu_status: providerStatus,
        ...(verified ? { payu_mihpayid: verified.id, payu_payment_mode: verified.mode, verified_at: now, verification_source: source, ...(verified.paymentDate ? { payment_date: verified.paymentDate } : {}) } : {}),
        updated_at: now,
      }).eq("txnid", txnid).eq("mode", previous.mode).eq("status", previous.status).neq("status", "success");
      const guarded = previous.payu_mihpayid == null ? update.is("payu_mihpayid", null) : update.eq("payu_mihpayid", previous.payu_mihpayid);
      const { data: saved, error } = await guarded.select("txnid");
      if (error) throw new Error("Webhook update unavailable"); // retryable 503 via the handler catch
      return Boolean(saved?.length);
    },
    receipt: async txnid => {
      const { issueAndDeliverReceipt } = await import("./receipt-email.server");
      return issueAndDeliverReceipt(supabaseAdmin, txnid);
    },
  });
}