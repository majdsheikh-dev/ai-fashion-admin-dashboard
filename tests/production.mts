import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { destinations } from "../src/config/navigation.ts";
import { origin } from "./test-origin.mts";
import { authRoutes } from "./auth-routes.mts";

const previewMarkers =
  /Browse modules|Search modules|Planned module|Dashboard preview|Clothing Recognition|\/dashboard\/ai\/|Use test values only|Checking format|Verification is unavailable|Authentication is unavailable|x-preview-render-test|Controlled preview render failure|TEST-ONLY|test-only-passphrase|preview@example.invalid|\/forgot-password|\/recovery-code|\/reset-password/;

test("production route manifests exclude dashboard and design system routes", async () => {
  for (const name of [
    "app-path-routes-manifest.json",
    "server/app-paths-manifest.json",
    "routes-manifest.json",
    "prerender-manifest.json",
  ]) {
    const manifest = JSON.parse(await readFile(join(".next", name), "utf8"));
    const text = JSON.stringify(manifest);
    assert.doesNotMatch(text, /dashboard|design-system|\(preview\)|\(auth\)/, name);
    for (const path of Object.keys(authRoutes)) assert.ok(!text.includes(path), name);
  }
});

for (const path of [
  ...destinations.map((item) => item.href),
  ...Object.keys(authRoutes),
  "/login/unknown",
  "/reset-password/unknown",
  "/dashboard/users?boundary=probe",
  "/dashboard?scenario=failure",
  "/dashboard/overview/scenarios",
  "/dashboard/ai",
  "/dashboard/ai/recommendations/details",
  "/dashboard/users/unknown",
  "/dashboard/users/usr_a7c3d914",
  "/dashboard/users/usr_ffffffff",
  "/dashboard/users/usr_bad-id",
  "/dashboard/users?scenario=mutation",
  "/dashboard/users/usr_a7c3d914?scenario=normal",
  "/dashboard/users/usr_a7c3d914/extra",
  ...["weather", "feedback", "notifications"].flatMap((k) =>
    ["?scenario=normal", "/unknown", "/fb_abc12340", "/nt_abc12340", "/detail/extra"].map(
      (v) => "/dashboard/" + k + v,
    ),
  ),
  ...["analytics", "admins", "security", "audit-logs", "system", "settings"].flatMap((k) =>
    ["?scenario=mock", "?mode=disabled", "/unknown", "/aud_001", "/aud_999", "/bad-id"].map(
      (v) => "/dashboard/" + k + v,
    ),
  ),
  "/dashboard/admins/adm_001",
  "/dashboard/security/sec_001",
  "/dashboard/audit-logs/aud_001/extra",
  "/dashboard/wardrobes?scenario=normal",
  "/dashboard/wardrobes?mode=disabled",
  "/dashboard/wardrobes/items/gmt_8cad31fe",
  "/dashboard/wardrobes/items/gmt_ffffffff",
  "/dashboard/wardrobes/items/invalid-id",
  "/dashboard/wardrobes/items/gmt_8cad31fe/edit",
  "/dashboard/wardrobes/items",
  "/dashboard/wardrobes/review",
  "/dashboard/wardrobes/review?scenario=conflict",
  "/dashboard/wardrobes/taxonomy",
  "/dashboard/wardrobes/taxonomy/create",
]) {
  test(`production denies direct GET ${path}`, async () => {
    const response = await fetch(new URL(path, origin), {
      headers: path.endsWith("?boundary=probe") ? { "x-preview-render-test": "fail" } : {},
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(response.status, 404);
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
    assert.match(
      response.headers.get("content-security-policy") ?? "",
      /frame-ancestors 'none'/,
    );
    assert.ok(!previewMarkers.test(await response.text()));
  });
}

test("production client and server bundles exclude overview fixtures and query tooling", async () => {
  for (const folder of [".next/static/chunks", ".next/server"]) {
    const files = (await readdir(folder, { recursive: true })).filter((file) =>
      file.endsWith(".js"),
    );
    assert.ok(files.length > 0);
    for (const file of files) {
      const source = await readFile(join(folder, file), "utf8");
      assert.doesNotMatch(
        source,
        /Aster Silk|Sample account locked|Propose digest|Administration data disabled|Synthetic data · Administration|Synthetic data · Operations|Saved outfit counts are unavailable|Confirm suspension|aud_001|INC-02|Operations preview unavailable|Operations data disabled|Saved outfits disappear|Seasonal collection|No observations or forecasts|Cancel schedule|Wardrobe preview unavailable|Wardrobe data disabled|Garment directory|Wardrobe sample|Correct metadata|Failed correction|Review saved|tax_custom|8cad31fe|Ocean blue|Oxford shirt|a7c3d914|User preview only|User data disabled|User directory|Synthetic account suspended|Suspend account|Reactivate account|Mutation failure|@tanstack\/react-table|Synthetic overview failure|Wardrobe labels reviewed|Overview data disabled|Synthetic data · Development preview|Failure then retry|x-preview-render-test|Controlled preview render failure|recharts-wrapper|No QueryClient set|@tanstack\/react-query/,
        file,
      );
    }
  }
});

test("the production client bundle omits showcase content and the server data setting", async () => {
  const folder = ".next/static/chunks";
  const files = (await readdir(folder, { recursive: true })).filter((file) =>
    file.endsWith(".js"),
  );
  assert.ok(files.length > 0);
  for (const file of files) {
    const contents = await readFile(join(folder, file), "utf8");
    assert.ok(!previewMarkers.test(contents), file);
    for (const path of Object.keys(authRoutes)) assert.ok(!contents.includes(path), file);
    assert.ok(
      !/Click to copy|Studio edit|Sample details|DASHBOARD_DATA_MODE/.test(contents),
      file,
    );
  }
});

test("the production server denies the development showcase", async () => {
  const response = await fetch(new URL("/design-system", origin), {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(response.status, 404);
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.doesNotMatch(await response.text(), /Click to copy|Studio edit|DASHBOARD_DATA_MODE/);
});

test("production startup refuses mock data before serving pages", () => {
  const result = spawnSync(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "3109"],
    {
      env: { ...process.env, NODE_ENV: "production", DASHBOARD_DATA_MODE: "mock" },
      encoding: "utf8",
      timeout: 15000,
    },
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Mock data requires a development or test runtime/);
});
