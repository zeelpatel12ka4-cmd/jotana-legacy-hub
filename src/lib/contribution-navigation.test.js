import { expect, test } from "bun:test";
import { DONATION_PATH } from "./support-config";

test("contribution intent resolves to the internal donation portal, never external contact", () => {
  expect(DONATION_PATH).toBe("/donate");
  const destination = new URL(DONATION_PATH, "https://sjkmjotana.org");
  expect(destination.origin).toBe("https://sjkmjotana.org");
  expect(destination.search).toBe("");
});