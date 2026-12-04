import { createFileRoute } from "@tanstack/react-router";
import { payuWebhookPost } from "@/lib/payu-webhook-route";

// Tokenized PayU webhook URL; identical processing to /api/public/payu/webhook.
export const Route = createFileRoute("/api/public/payu/webhook_/17620231-7cdf-4129-a4e8-36938fea035a")({
  server: { handlers: { POST: payuWebhookPost } },
});
