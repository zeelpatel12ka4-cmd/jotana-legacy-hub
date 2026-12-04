import { describe, expect, test } from "bun:test";
import { Route as legacy } from "../routes/api/public/payu/webhook";
import { Route as tokenized } from "../routes/api/public/payu/webhook_.17620231-7cdf-4129-a4e8-36938fea035a";
import { payuWebhookPost } from "./payu-webhook-route";

describe("PayU webhook paths", () => {
  test("legacy and tokenized routes use the exact same secure handler", () => {
    expect(legacy.options.server.handlers.POST).toBe(payuWebhookPost);
    expect(tokenized.options.server.handlers.POST).toBe(payuWebhookPost);
    expect(Object.keys(tokenized.options.server.handlers)).toEqual(["POST"]);
  });
});
