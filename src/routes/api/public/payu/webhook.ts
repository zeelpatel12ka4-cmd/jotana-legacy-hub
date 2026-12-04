import { createFileRoute } from "@tanstack/react-router";
import { payuWebhookPost } from "@/lib/payu-webhook-route";

// Backward-compatible alias; identical processing to the tokenized URL.
export const Route = createFileRoute("/api/public/payu/webhook")({
  server: { handlers: { POST: payuWebhookPost } },
});
