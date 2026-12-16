import assert from "node:assert/strict";
import { test } from "node:test";

import { origin } from "./test-origin.mts";

test("the public foundation renders with safe response headers", async () => {
  const response = await fetch(origin, {
    redirect: "error",
    signal: AbortSignal.timeout(60000),
  });
  assert.equal(response.status, 200);
  const { headers } = response;
  assert.equal(headers.has("x-powered-by"), false);
  assert.equal(headers.get("x-frame-options"), "DENY");
  assert.equal(headers.get("x-content-type-options"), "nosniff");
  assert.equal(headers.get("referrer-policy"), "no-referrer");
  assert.equal(headers.get("permissions-policy"), "camera=(), microphone=(), geolocation=()");
  const policy = headers.get("content-security-policy") ?? "";
  for (const directive of [
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ]) {
    assert.ok(
      policy.split(";").some((entry) => entry.trim() === directive),
      directive,
    );
  }
  const html = await response.text();
  assert.match(html, /<h1[^>]*>Admin\s*<br\s*\/?>Dashboard<\/h1>/);
  assert.match(html, /Foundation ready/);
  assert.doesNotMatch(html, /DASHBOARD_DATA_MODE/);
});

test("unknown routes return 404 with clickjacking protection", async () => {
  const response = await fetch(new URL("/missing-foundation-page", origin), {
    redirect: "error",
    signal: AbortSignal.timeout(60000),
  });
  assert.equal(response.status, 404);
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  await response.body?.cancel();
});
