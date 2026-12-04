import { createFileRoute } from "@tanstack/react-router";
import { payuWebhookPost } from "@/lib/payu-webhook-route";

// Exact-match root PayU webhook alias; POST shares the same handler as /api/public/payu/webhook.
export const Route = createFileRoute("/7f3a9c21-5d84-4e62-a1b7-8c9d0e6f1234")({
  server: {
    handlers: {
      GET: async () => new Response("PayU webhook endpoint: POST only", { status: 200, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain" } }),
      POST: payuWebhookPost,
    },
  },
});
