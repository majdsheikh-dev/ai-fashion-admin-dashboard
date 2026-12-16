import assert from "node:assert/strict";
import { test } from "node:test";
import { schemas, validate } from "../src/features/auth/schemas.ts";
import { proposedResponse } from "../src/features/auth/contracts.ts";

test("login and recovery reject malformed email without echoing input", () => {
  assert.deepEqual(validate("login", { email: "invalid", password: "" }), {
    email: "Enter a valid email address.",
    password: "Enter your password.",
  });
  assert.equal(schemas["forgot-password"].safeParse({ email: "no-at" }).success, false);
  assert.deepEqual(
    validate("login", { email: "test@example.invalid", password: "synthetic" }),
    {},
  );
});
test("proposed reset rule compares unmodified Unicode passphrases", () => {
  const password = "🌱".repeat(15);
  assert.deepEqual(validate("reset-password", { password, confirmation: password }), {});
  assert.ok(
    validate("reset-password", { password, confirmation: password + " " }).confirmation,
  );
  assert.ok(
    validate("reset-password", { password: "🌱".repeat(8), confirmation: "" }).password,
  );
});
test("codes are format checked only", () => {
  for (const code of ["00001", "1234567", "00123a", "12 345"])
    assert.ok(validate("mfa", { code }).code);
  assert.deepEqual(validate("mfa", { code: "001234" }), {});
  assert.ok(validate("recovery-code", { code: "AB!" }).code);
  assert.deepEqual(validate("recovery-code", { code: "TEST-ONLY" }), {});
});
test("PROPOSED response rejects incomplete session and unknown error categories", () => {
  for (const value of [
    { state: "authenticated" },
    { state: "error", category: "account_missing" },
  ])
    assert.equal(proposedResponse.safeParse(value).success, false);
});
