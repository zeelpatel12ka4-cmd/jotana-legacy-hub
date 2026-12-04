import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { PAYU_WEBHOOK_TOKEN_PATH, payuWebhookPost } from "./payu-webhook-route";

const legacy = readFileSync("src/routes/api/public/payu/webhook.ts", "utf8");
const tokenized = readFileSync("src/routes/api/public/payu/webhook_.b0bf15bc-de25-4877-a831-d18484516e26.ts", "utf8");

describe("PayU webhook URLs", () => {
  test("tokenized path is a fixed UUID under the webhook path", () => {
    expect(PAYU_WEBHOOK_TOKEN_PATH).toMatch(/^\/api\/public\/payu\/webhook\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
  test("both routes use the same shared POST handler and nothing else", () => {
    for (const src of [legacy, tokenized]) {
      expect(src).toContain("handlers: { POST: payuWebhookPost }");
      expect(src).not.toContain("receivePayuWebhook");
    }
    expect(legacy).toContain('createFileRoute("/api/public/payu/webhook")');
    expect(tokenized).toContain('createFileRoute("/api/public/payu/webhook_/b0bf15bc-de25-4877-a831-d18484516e26")');
  });
  test("unsupported content is rejected by the shared handler without touching data", async () => {
    const res = await payuWebhookPost({ request: new Request("https://sjkmjotana.org" + PAYU_WEBHOOK_TOKEN_PATH, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }) });
    expect([415, 503]).toContain(res.status);
  });
});

describe("root UUID PayU webhook alias", () => {
  const root = readFileSync("src/routes/7f3a9c21-5d84-4e62-a1b7-8c9d0e6f1234.ts", "utf8");
  test("is an exact static route using the shared POST handler", () => {
    expect(root).toContain('createFileRoute("/7f3a9c21-5d84-4e62-a1b7-8c9d0e6f1234")');
    expect(root).toContain("POST: payuWebhookPost");
    expect(root).not.toContain("$");
    expect(root).not.toContain("receivePayuWebhook");
  });
});
