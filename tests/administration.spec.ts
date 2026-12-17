import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { monitorPage } from "./diagnostics";
monitorPage();
const mock = process.env.TEST_OVERVIEW === "mock";
const paths = ["analytics", "admins", "security", "audit-logs", "system", "settings"];
const btn = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
async function shot(p: Page, name: string, fullPage = false) {
  if (process.env.CAPTURE_ADMIN === "1" && test.info().project.use.channel === "chrome")
    await p.screenshot({
      path: "docs/screenshots/phase-10/" + name + ".png",
      fullPage,
      animations: "disabled",
    });
}
async function scan(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect.soft(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
}
async function visit(p: Page, k: string) {
  const r = await p.goto("/dashboard/" + k);
  expect(r?.status()).toBe(200);
  await expect(p.locator("header input[type=radio]:checked")).toHaveCount(1);
}

test("administration rejects unknown records", async ({ request }) => {
  for (const id of ["bad", "aud_999", "aud_001/extra", ...(mock ? [] : ["aud_001"])])
    expect((await request.get("/dashboard/audit-logs/" + id)).status()).toBe(404);
});
if (!mock)
  test("administration disabled", async ({ page: p }) => {
    for (const k of paths) {
      await visit(p, k + "?scenario=mock");
      await expect(
        p.getByText((k === "analytics" ? "Operations" : "Administration") + " data disabled"),
      ).toBeVisible();
      await expect(p.locator("main button, main select, main input")).toHaveCount(0);
      await expect(p.getByLabel("Scenario")).toHaveCount(0);
      if (k === "admins") await shot(p, "disabled");
      await scan(p);
    }
  });
else {
  for (const k of [...paths, "audit-logs/aud_001"])
    for (const theme of ["light", "dark"])
      test(k + " " + theme + " responsive administration", async ({ page: p }) => {
        await visit(p, k);
        await expect(
          p.getByText(
            "Synthetic data · " + (k === "analytics" ? "Operations" : "Administration"),
          ),
        ).toBeVisible();
        await expect(p.getByLabel("Scenario")).toHaveValue("Normal");
        await p.locator("header").getByRole("radio", { name: theme }).check();
        await expect(p.locator("html")).toHaveClass(new RegExp(theme));
        await expect(
          p
            .locator(
              k === "analytics" || k === "security"
                ? ".recharts-bar"
                : k === "settings"
                  ? "fieldset select"
                  : k === "system"
                    ? "text=INC-02"
                    : k.includes("/")
                      ? "dd"
                      : "table[aria-label] tbody tr",
            )
            .first(),
        ).toBeVisible();
        for (const width of [1440, 1920, 1280, 1024, 768, 390, 320]) {
          await p.setViewportSize({ width, height: width > 900 ? 960 : 844 });
          await expect
            .poll(() => p.evaluate(() => document.documentElement.scrollWidth - innerWidth))
            .toBeLessThanOrEqual(0);
          if ((width === 1440 || width === 390) && !k.includes("/"))
            await shot(p, k + (width === 390 ? "-mobile-" : "-") + theme, true);
          if (width === 320 && ["admins", "audit-logs", "security"].includes(k))
            await expect(p.getByText(/Scroll horizontally for more columns/)).toBeVisible();
          if (width === 320 || width === 1440) await scan(p);
        }
      });
  test("analytics builder and aggregate download", async ({ page: p }) => {
    await visit(p, "analytics");
    await p.getByLabel("Date range").selectOption("30");
    await p.getByLabel("Metric group").selectOption("Wardrobe");
    await p.getByLabel("Report type").selectOption("Category breakdown");
    await btn(p, "Preview report").click();
    await expect(p.getByText(/30 days from 2026-11-01/)).toBeVisible();
    await expect(p.getByText("149,600", { exact: true })).toBeVisible();
    await expect(p.getByText(/149,600 stored items/)).toBeVisible();
    await expect(p.getByText(/34\.4%/)).toBeVisible();
    await expect(p.locator("main")).not.toContainText("149600");
    await shot(p, "report", true);
    const download = p.waitForEvent("download");
    await btn(p, "Export CSV").click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("synthetic-30d.csv");
    const content = await (
      await import("node:fs/promises")
    ).readFile(await file.path(), "utf8");
    expect(content).toContain('"Tops"');
    expect(content).toContain('"149,600"');
    expect(content).not.toMatch(/@|Cases|Weather/);
    await p.getByLabel("Scenario").selectOption("Partial");
    await expect(p.getByText("Unknown", { exact: true }).first()).toBeVisible();
    await expect(p.getByText(/Partial data · Saved outfit/)).toBeVisible();
    await shot(p, "partial", true);
  });
  test("admin permissions, protections, confirmation and conflict", async ({ page: p }) => {
    await visit(p, "admins");
    await p.getByText(/Roles and permissions/).click();
    await p.getByLabel("Inspect role").selectOption("Support");
    await expect(p.getByRole("region", { name: "Permission matrix" })).toContainText(
      "Assigned cases",
    );
    await shot(p, "matrix", true);
    await p.getByText(/Roles and permissions/).click();
    await p.getByLabel("Role", { exact: true }).selectOption("Super Admin");
    await btn(p, "Beryl Silk").press("Enter");
    await expect(p.getByText(/Last active Super Admin/)).toBeVisible();
    await expect(btn(p, "Change role")).toHaveCount(0);
    await expect(btn(p, "Suspend")).toHaveCount(0);
    await shot(p, "protected");
    await p.keyboard.press("Escape");
    await expect(btn(p, "Beryl Silk")).toBeFocused();
    await btn(p, "Clear filters").click();
    await p.getByLabel("Search directory").fill("Cove Silk");
    await btn(p, "Cove Silk").press("Enter");
    await expect(btn(p, "Suspend")).toBeVisible();
    await expect(btn(p, "Suspend")).toHaveClass(/bg-destructive/);
    await shot(p, "administrator");
    await scan(p);
    await p.setViewportSize({ width: 320, height: 420 });
    await btn(p, "Suspend").press("Enter");
    await expect(btn(p, "Confirm suspension")).toHaveClass(/bg-destructive/);
    await expect(btn(p, "Confirm suspension")).toBeInViewport();
    await shot(p, "confirmation");
    await btn(p, "Confirm suspension").click();
    await expect(p.getByText(/Saved locally · Cove Silk · Suspended/)).toBeVisible();
    await p.getByLabel("Scenario").selectOption("Version conflict");
    await p.getByLabel("Search directory").fill("Cove Silk");
    await btn(p, "Cove Silk").click();
    await btn(p, "Suspend").click();
    await btn(p, "Confirm suspension").click();
    await expect(p.getByRole("alert")).toContainText("Version conflict");
    await expect(p.getByRole("alert")).toBeInViewport();
    await expect(btn(p, "Confirm suspension")).toHaveCount(0);
    await shot(p, "conflict");
  });
  test("dark mobile actions protect self and unavailable staff", async ({ page: p }) => {
    await visit(p, "admins");
    await p.locator("header").getByRole("radio", { name: "Dark" }).check();
    await p.setViewportSize({ width: 390, height: 844 });
    await btn(p, "Aster Silk").press("Enter");
    await expect(p.getByText(/Self-suspension/)).toBeVisible();
    await expect(btn(p, "Change role")).toHaveCount(0);
    await expect(btn(p, "Suspend")).toHaveCount(0);
    await btn(p, "Close").click();
    await p.getByLabel("Search directory").fill("Cove Silk");
    await btn(p, "Cove Silk").press("Enter");
    await expect(btn(p, "Suspend")).toHaveClass(/bg-destructive/);
    await btn(p, "Suspend").click();
    await expect(btn(p, "Confirm suspension")).toBeInViewport();
    await scan(p);
    await shot(p, "confirmation-dark");
    await btn(p, "Back").click();
    await expect(btn(p, "Suspend")).toBeVisible();
    await btn(p, "Close").click();
    await p.getByLabel("Scenario").selectOption("Missing detail");
    await btn(p, "Aster Silk").press("Enter");
    await expect(p.getByText("Record unavailable")).toBeVisible();
    await expect(p.getByRole("dialog").getByRole("button")).toHaveCount(1);
  });
  test("security severity and review", async ({ page: p }) => {
    await visit(p, "security");
    await p.getByLabel("Severity", { exact: true }).selectOption("Medium");
    await btn(p, "Sign-in failed").first().click();
    await expect(btn(p, "Acknowledge")).toBeVisible();
    await shot(p, "event");
    await scan(p);
    await p.getByLabel(/Review note/).fill("Sample check complete");
    await btn(p, "Add note").click();
    await shot(p, "review");
    await btn(p, "Confirm").click();
    await expect(p.getByText(/Saved locally/)).toBeVisible();
    await btn(p, "Sign-in failed").first().click();
    await expect(p.getByText("Sample check complete")).toBeVisible();
    await btn(p, "Acknowledge").click();
    await btn(p, "Confirm").click();
    await expect(p.getByText(/Saved locally.*Acknowledged/)).toBeVisible();
  });
  test("read only filtered audit", async ({ page: p }) => {
    await visit(p, "audit-logs");
    await p.getByLabel("Actor", { exact: true }).selectOption("Operator A");
    await p.getByLabel("Outcome", { exact: true }).selectOption("Accepted");
    await p.getByLabel("Recorded", { exact: true }).selectOption("7");
    await p.getByRole("link", { name: "Review label" }).first().click();
    await expect(p).toHaveURL("/dashboard/audit-logs/aud_001");
    await expect(p.getByRole("navigation", { name: "Breadcrumb" })).toContainText(
      "Audit event",
    );
    await expect(p.getByText("sample-001")).toBeVisible();
    await expect(p.locator("main textarea")).toHaveCount(0);
    await shot(p, "audit-detail");
    await p.getByLabel("Scenario").selectOption("Missing detail");
    await expect(p.getByText("Event unavailable")).toBeVisible();
  });
  test("unconfigured health and temporary preferences", async ({ page: p }) => {
    await visit(p, "system");
    await expect(p.getByText("Not configured", { exact: true })).toHaveCount(9);
    await expect(p.getByText(/INC-02/)).toBeVisible();
    await shot(p, "unconfigured");
    await p.getByLabel("Scenario").selectOption("Partial");
    await expect(p.getByText(/Partial data · Check durations/)).toBeVisible();
    await shot(p, "health-partial", true);
    await visit(p, "settings");
    await p.getByLabel("Notification digest").selectOption("Daily");
    await btn(p, "Save preview").click();
    await expect(p.getByText(/Saved locally.*Daily/)).toBeVisible();
    await shot(p, "policy");
    await p.reload();
    await expect(p.getByLabel("Notification digest")).toHaveValue("Weekly");
  });
  test("directory loading, recovery and no matches", async ({ page: p }) => {
    await visit(p, "admins");
    await p.getByLabel("Scenario").selectOption("Slow");
    await expect(p.getByText(/Loading directory/)).toBeVisible();
    await expect(btn(p, "Draft invitation")).toBeDisabled();
    await shot(p, "loading");
    await p.getByLabel("Scenario").selectOption("Provider failure");
    await expect(btn(p, "Try again")).toBeVisible();
    await expect(btn(p, "Draft invitation")).toBeDisabled();
    await shot(p, "error");
    await btn(p, "Try again").click();
    await expect(btn(p, "Aster Silk")).toBeVisible();
    await expect(p.locator("option:checked").filter({ hasText: "Recovered" })).toHaveCount(1);
    await shot(p, "recovery");
    await p.getByLabel("Search directory").fill("missing");
    await expect(p.getByText("No matching results")).toBeVisible();
    await shot(p, "empty");
  });
}
