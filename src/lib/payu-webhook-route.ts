// Shared POST handler for every PayU webhook path, so the legacy alias and tokenized URL stay identical.
export async function payuWebhookPost({ request }: { request: Request }): Promise<Response> {
  try {
    const { receivePayuWebhook } = await import("@/lib/payu-webhook.server");
    return await receivePayuWebhook(request);
  } catch {
    return new Response("Notification not accepted", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
