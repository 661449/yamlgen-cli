import test from "node:test";
import assert from "node:assert/strict";
import {
  findPlaceholders,
  formatMissing,
  MissingEnvError,
  renderTemplate,
} from "../src/render.ts";

test("renders known environment variables", () => {
  const result = renderTemplate("image: ${IMAGE}\nport: ${PORT}", {
    env: { IMAGE: "ghcr.io/team/api", PORT: "8080" },
  });
  assert.equal(result.output, "image: ghcr.io/team/api\nport: 8080");
  assert.deepEqual(result.used, ["IMAGE", "PORT"]);
  assert.deepEqual(result.missing, []);
});

test("uses fallback values when a variable is unset", () => {
  const result = renderTemplate("replicas: ${REPLICAS:-2}", { env: {} });
  assert.equal(result.output, "replicas: 2");
  assert.deepEqual(result.missing, []);
});

test("leaves empty fallbacks empty", () => {
  const result = renderTemplate("note: ${NOTE:-}", { env: {} });
  assert.equal(result.output, "note: ");
});

test("leaves bare dollar names untouched", () => {
  const result = renderTemplate("cost: $5\nname: ${APP}", {
    env: { APP: "api" },
  });
  assert.equal(result.output, "cost: $5\nname: api");
});

test("non-strict mode reports missing keys and writes empty strings", () => {
  const result = renderTemplate("token: ${TOKEN}\nname: ${NAME}", {
    env: { NAME: "api" },
  });
  assert.equal(result.output, "token: \nname: api");
  assert.deepEqual(result.missing, ["TOKEN"]);
  assert.deepEqual(result.used, ["NAME"]);
});

test("strict mode throws sorted missing keys", () => {
  assert.throws(
    () => renderTemplate("${ZED} ${ALPHA}", { env: {}, strict: true }),
    (error: unknown) => {
      assert.ok(error instanceof MissingEnvError);
      assert.deepEqual(error.keys, ["ALPHA", "ZED"]);
      return true;
    },
  );
});

test("findPlaceholders returns unique sorted names", () => {
  const names = findPlaceholders("${APP} ${APP} ${PORT:-3000} ${APP}");
  assert.deepEqual(names, ["APP", "PORT"]);
});

test("formatMissing handles zero, one, and many keys", () => {
  assert.equal(formatMissing([]), "");
  assert.equal(formatMissing(["APP"]), "missing environment variable: APP");
  assert.equal(
    formatMissing(["APP", "PORT"]),
    "missing environment variables: APP, PORT",
  );
});
