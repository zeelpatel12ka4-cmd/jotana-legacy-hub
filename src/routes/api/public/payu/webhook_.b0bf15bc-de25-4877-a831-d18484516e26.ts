import { createFileRoute } from "@tanstack/react-router";
import { payuWebhookPost } from "@/lib/payu-webhook-route";

// Tokenized PayU webhook URL; same handler as /api/public/payu/webhook.
export const Route = createFileRoute("/api/public/payu/webhook_/b0bf15bc-de25-4877-a831-d18484516e26")({
  server: { handlers: { POST: payuWebhookPost } },
});
