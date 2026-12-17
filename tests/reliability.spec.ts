import { test, expect, type Page } from "@playwright/test";
import { monitorPage } from "./diagnostics";
monitorPage();
const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
async function capture(p: Page, name: string) {
  if (process.env.CAPTURE_QUALITY === "1" && test.info().project.use.channel === "chrome")
    await p.screenshot({
      path: "docs/screenshots/phase-10-2/" + name + ".png",
      animations: "disabled",
    });
}
test("history preserves the shell and active destination", async ({ page: p }) => {
  await p.goto("/dashboard/settings");
  await expect(p.locator("header input:checked")).toHaveCount(1);
  const header = await p.locator("header").elementHandle();
  for (const theme of ["Dark", "Light", "Dark", "Light"])
    await p.locator("header").getByRole("radio", { name: theme }).check();
  const active = p.locator('#desktop-sidebar a[aria-current="page"]');
  await p.locator('#desktop-sidebar a[href="/dashboard/security"]').press("Enter");
  await expect(active).toHaveAttribute("href", "/dashboard/security");
  await p.goBack();
  await expect(active).toHaveAttribute("href", "/dashboard/settings");
  await p.goForward();
  await expect(active).toHaveAttribute("href", "/dashboard/security");
  expect(await header?.evaluate((h) => h === document.querySelector("header"))).toBe(true);
});
if (process.env.TEST_OVERVIEW === "mock") {
  test("cancel slow directory, recover and search repeatedly", async ({ page: p }) => {
    await p.goto("/dashboard/admins");
    await expect(button(p, "Aster Silk")).toBeVisible();
    await p.getByRole("radio", { name: "Light" }).check();
    await capture(p, "desktop");
    await button(p, "Collapse sidebar").click();
    await p.getByRole("radio", { name: "Dark" }).check();
    await capture(p, "compact");
    const scenario = p.getByLabel("Scenario");
    await scenario.selectOption("Slow");
    await expect(p.getByText(/Loading directory/)).toBeVisible();
    await capture(p, "loading");
    await scenario.selectOption("Provider failure");
    await expect(button(p, "Try again")).toBeVisible();
    await capture(p, "failure");
    await button(p, "Try again").click();
    await expect(button(p, "Aster Silk")).toBeVisible();
    await capture(p, "recovered");
    for (let i = 0; i < 3; i++) await button(p, "Refresh").click();
    const role = p.getByLabel("Role", { exact: true });
    for (const index of [1, 2, 1, 0]) await role.selectOption({ index });
    for (const term of ["missing", "Aster", "Silk", "missing", "Cove"])
      await p.getByLabel("Search directory").fill(term);
    await expect(button(p, "Aster Silk")).toHaveCount(0);
    const cove = button(p, "Cove Silk");
    await expect(cove).toBeVisible();
    await p.setViewportSize({ width: 390, height: 790 });
    await p.evaluate(() => window.scrollTo(0, 0));
    await capture(p, "mobile");
    await cove.scrollIntoViewIfNeeded();
    await capture(p, "table");
    for (let i = 0; i < 4; i++) {
      await cove.press("Enter");
      await expect(button(p, "Suspend")).toBeVisible();
      await p.keyboard.press("Escape");
      await expect(cove).toBeFocused();
    }
    await p.setViewportSize({ width: 320, height: 420 });
    await cove.press("Enter");
    await button(p, "Suspend").press("Enter");
    await expect(button(p, "Confirm suspension")).toBeInViewport();
    await capture(p, "confirmation");
  });
  test("audit trail returns to directory with the keyboard", async ({ page: p }) => {
    await p.goto("/dashboard/audit-logs/aud_001");
    const crumb = p.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumb.locator('[aria-current="page"]')).toHaveText("Audit event");
    await expect(p.locator("header input:checked")).toHaveCount(1);
    await expect(p.getByText("sample-001")).toBeVisible();
    await capture(p, "detail");
    await crumb.getByRole("link", { name: /Audit/ }).press("Enter");
    await expect(p.locator("main table tbody tr").first()).toBeVisible();
    await expect(crumb).toHaveCount(0);
  });
}

test("short navigation panels reveal the current destination", async ({ page: p }) => {
  await p.setViewportSize({ width: 1024, height: 420 });
  await p.goto("/dashboard/settings");
  await expect(p.locator("header input:checked")).toHaveCount(1);
  const current = p.locator('#desktop-sidebar a[aria-current="page"]');
  await expect(current).toBeInViewport({ ratio: 0.99 });
  await button(p, "Collapse sidebar").press("Enter");
  await expect(current).toBeInViewport({ ratio: 0.99 });
  await p.setViewportSize({ width: 320, height: 420 });
  await button(p, "Open navigation").press("Enter");
  const drawer = p.getByRole("dialog", { name: "Navigation" });
  await expect(drawer.locator('a[aria-current="page"]')).toBeInViewport({ ratio: 0.99 });
  await p.keyboard.press("Control+k");
  await expect(p.getByRole("dialog")).toHaveCount(1);
  await expect(drawer).toBeVisible();
  await p.keyboard.press("Escape");
  await expect(button(p, "Open navigation")).toBeFocused();
});
