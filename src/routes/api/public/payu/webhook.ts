import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/payu/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { receivePayuWebhook } = await import("@/lib/payu-webhook.server");
          return await receivePayuWebhook(request);
        } catch {
          return new Response("Notification not accepted", { status: 503, headers: { "Cache-Control": "no-store" } });
        }
      },
    },
  },
});