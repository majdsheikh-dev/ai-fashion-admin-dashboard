import assert from "node:assert/strict";
import { test } from "node:test";
import { parseServerEnvironment, publicSchema } from "../src/config/environment.ts";

test("the public configuration exposes only the application name", () => {
  assert.deepEqual(publicSchema.parse({ DASHBOARD_DATA_MODE: "mock", unrelated: "ignored" }), {
    NEXT_PUBLIC_APP_NAME: "AI Fashion Assistant",
  });
  assert.equal(
    publicSchema.parse({ NEXT_PUBLIC_APP_NAME: "  Demo " }).NEXT_PUBLIC_APP_NAME,
    "Demo",
  );
  for (const name of [" ", "x".repeat(65)]) {
    assert.equal(publicSchema.safeParse({ NEXT_PUBLIC_APP_NAME: name }).success, false);
  }
});

test("data access defaults to disabled and rejects unrecognized modes without echoing input", () => {
  assert.deepEqual(parseServerEnvironment({}, "production"), {
    DASHBOARD_DATA_MODE: "disabled",
  });
  assert.throws(
    () => parseServerEnvironment({ DASHBOARD_DATA_MODE: "unexpected" }, "development"),
    {
      message: "Invalid DASHBOARD_DATA_MODE configuration.",
    },
  );
});

test("only explicit development and test runtimes accept the reserved mock mode", () => {
  const input = { DASHBOARD_DATA_MODE: "mock" };
  for (const runtime of ["production", "staging", undefined]) {
    assert.throws(
      () => parseServerEnvironment(input, runtime),
      /requires a development or test runtime/,
    );
  }
  for (const runtime of ["development", "test"]) {
    assert.deepEqual(parseServerEnvironment(input, runtime), input);
  }
});
