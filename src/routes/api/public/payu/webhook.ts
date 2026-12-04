import { createFileRoute } from "@tanstack/react-router";
import { payuWebhookPost } from "@/lib/payu-webhook-route";

// Backward-compatible alias; same processing as the tokenized endpoint.
export const Route = createFileRoute("/api/public/payu/webhook")({
  server: { handlers: { POST: payuWebhookPost } },
});
