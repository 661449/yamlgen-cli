import test from "node:test";
import assert from "node:assert/strict";
import { renderTemplate } from "../src/render.ts";

test("renders known environment variables", () => {
  const result = renderTemplate("image: ${IMAGE}", {
    env: { IMAGE: "ghcr.io/team/api" },
  });
  assert.equal(result.output, "image: ghcr.io/team/api");
  assert.deepEqual(result.used, ["IMAGE"]);
});

test("reports missing keys in non-strict mode", () => {
  const result = renderTemplate("token: ${TOKEN}", { env: {} });
  assert.equal(result.output, "token: ");
  assert.deepEqual(result.missing, ["TOKEN"]);
});
