// Shared POST handler for every PayU webhook URL so all aliases run identical verification.
export const PAYU_WEBHOOK_TOKEN_PATH = "/api/public/payu/webhook/b0bf15bc-de25-4877-a831-d18484516e26";

export async function payuWebhookPost({ request }: { request: Request }): Promise<Response> {
  try {
    const { receivePayuWebhook } = await import("./payu-webhook.server");
    return await receivePayuWebhook(request);
  } catch {
    return new Response("Notification not accepted", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
