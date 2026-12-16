import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { monitorPage } from "./diagnostics";

monitorPage();
const path = "/dashboard/users";
const detail = path + "/usr_a7c3d914";
const mock = process.env.TEST_OVERVIEW === "mock";
const directory = (page: Page) => page.getByRole("table", { name: "User directory" });
const scenario = (page: Page) => page.getByRole("combobox", { name: /Scenario/ });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const dialog = (page: Page) => page.getByRole("alertdialog");
const first = (page: Page) => page.getByRole("link", { name: "Details for Amber Loom" });
async function shot(page: Page, name: string, fullPage = true) {
  if (test.info().project.use.channel !== "chrome" || process.env.CAPTURE_USERS !== "1") return;
  await page.mouse.move(0, 0);
  await page.screenshot({
    path: "docs/screenshots/phase-06/" + name + ".png",
    fullPage,
    animations: "disabled",
  });
}
async function scan(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect
    .soft(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]))
    .toEqual([]);
}
async function list(page: Page) {
  const response = await page.goto(path);
  expect(response?.status()).toBe(200);
  await expect(page.getByText("Synthetic data · User preview only")).toBeVisible();
  await expect(directory(page).locator("tbody tr")).toHaveCount(10);
}
async function checkWidths(page: Page, view: string, theme: string) {
  for (const width of [1440, 1920, 1280, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width >= 1024 ? 960 : 844 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
      .toBeLessThanOrEqual(0);
    if (view === "list") {
      await expect(directory(page)).toBeVisible();
      await expect(page.getByText("Page 1 of 7 · 64 results")).toBeVisible();
      await expect(
        page.getByRole("region", { name: "User directory scroll area" }),
      ).toBeVisible();
    } else await expect(button(page, "Suspend account")).toBeVisible();
    if (width === 1440)
      await shot(page, (view === "list" ? "desktop-list" : "details") + "-" + theme);
    if (width === 390 && view === "list") await shot(page, "mobile-list-" + theme);
    if (width === 1440 || width === 320) await scan(page);
  }
}

test("development rejects malformed, missing and nested IDs", async ({ request }) => {
  for (const url of [
    path + "/usr_ffffffff",
    path + "/usr_b@d",
    path + "/usr_A7C3D914",
    detail + "/extra",
    ...(mock ? [] : [detail]),
  ]) {
    const response = await request.get(url);
    expect(response.status(), url).toBe(404);
    expect(response.headers()["x-frame-options"]).toBe("DENY");
    expect(await response.text()).not.toContain("Planned module");
  }
});
if (mock)
  test("list state survives a nested visit including page, filter and sort", async ({
    page,
  }) => {
    await list(page);
    await page.getByLabel("Account status").selectOption("active");
    await button(page, "User").click();
    await expect(page.locator('th[aria-sort="ascending"]')).toHaveText("User");
    await button(page, "Next page").click();
    await expect(page.getByText(/Page 2 of 6/)).toBeVisible();
    const cell = directory(page).locator("tbody tr").first().getByRole("link").first();
    const name = await cell.innerText();
    await cell.click();
    await page.getByRole("link", { name: "Back to users" }).click();
    await expect(page.getByLabel("Account status")).toHaveValue("active");
    await expect(page.locator('th[aria-sort="ascending"]')).toHaveText("User");
    await expect(page.getByText(/Page 2 of 6/)).toBeVisible();
    await expect(cell).toHaveText(name);
  });
if (!mock) {
  test("disabled directory has no records, mock controls or data override", async ({
    page,
  }) => {
    await page.goto(path + "?scenario=normal");
    await expect(page.getByText("User data disabled")).toBeVisible();
    await expect(scenario(page)).toHaveCount(0);
    await expect(directory(page)).toHaveCount(0);
    await expect(page.getByText(/Synthetic data|Amber Loom/)).toHaveCount(0);
    await shot(page, "disabled");
    await scan(page);
  });
} else {
  for (const theme of ["light", "dark"]) {
    test(theme + " responsive directory, keyboard row access and details", async ({ page }) => {
      await list(page);
      await page.getByRole("radio", { name: theme }).check();
      await expect(page.locator("html")).toHaveClass(new RegExp(theme));
      await checkWidths(page, "list", theme);
      const name = page.getByRole("link", { name: "Amber Loom", exact: true });
      await name.focus();
      await name.press("Enter");
      await expect(page).toHaveURL(detail);
      await expect(page.getByRole("heading", { level: 1, name: "User details" })).toBeVisible();
      await expect(
        page.getByRole("navigation", { name: "Breadcrumb" }).locator("li"),
      ).toHaveText(["Overview", "Workspace", "Users", "User details"]);
      await expect(page.getByText("usr_a7c3d914")).toBeVisible();
      await checkWidths(page, "detail", theme);
      await page.setViewportSize({ width: 1280, height: 940 });
      await expect(
        page.locator('a[href="/dashboard/users"][aria-current="page"]'),
      ).toBeVisible();
      await page
        .getByRole("navigation", { name: "Breadcrumb" })
        .getByRole("link", { name: "Users" })
        .click();
      await expect(directory(page)).toBeVisible();
    });
  }
  test("debounce, URL rejection, filters, sorting, page controls, visibility and refresh", async ({
    page,
  }) => {
    await list(page);
    const table = directory(page);
    const next = button(page, "Next page");
    await next.focus();
    await next.press("Enter");
    await expect(page.getByText(/Page 2 of 7/)).toBeVisible();
    await page.getByLabel("Rows per page").selectOption("20");
    await expect(page.getByText(/Page 1 of 4/)).toBeVisible();
    await next.click();
    await expect(page.getByText(/Page 2 of 4/)).toBeVisible();
    const search = page.getByRole("searchbox", { name: "Search users" });
    await search.fill("Violet");
    expect(await table.locator("tbody tr").count()).toBe(20);
    await search.fill("amber.loom@example.invalid");
    await expect(page.getByText("Page 1 of 1 · 1 result")).toBeVisible();
    await expect(first(page)).toBeVisible();
    await search.fill("https://example.invalid");
    await expect(page.getByRole("main").getByRole("alert")).toContainText("Search unchanged");
    await search.fill("usr_a7c3d914");
    await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
    await search.fill("no matches here");
    await expect(page.getByText("No matching results")).toBeVisible();
    await shot(page, "empty-search");
    await button(page, "Clear filters").click();
    await page.getByLabel("Account status").selectOption("suspended");
    await page.getByLabel("Registration period").selectOption("30");
    await expect(page.getByText("Page 1 of 1 · 2 results")).toBeVisible();
    await button(page, "User").click();
    await expect(page.locator('th[aria-sort="ascending"]')).toHaveText("User");
    await expect(table.locator("tbody tr").first()).toContainText("Amber Stitch");
    await shot(page, "filtered");
    await button(page, "Columns").click();
    await page.getByRole("menuitemcheckbox", { name: "Identifier" }).click();
    await page.keyboard.press("Escape");
    await expect(table.getByRole("columnheader", { name: "Identifier" })).toBeVisible();
    await button(page, "Refresh").click();
    await expect(button(page, "Refreshing…")).toBeVisible();
    await expect(button(page, "Refresh")).toBeEnabled();
    await button(page, "Clear filters").click();
    await expect(table.locator("tbody tr")).toHaveCount(20);
  });
  test("cancel, guard duplicate submit, suspend, reconcile caches, reactivate and reset", async ({
    page,
  }) => {
    await list(page);
    await first(page).click();
    const suspend = button(page, "Suspend account");
    await suspend.click();
    await expect(button(page, "Cancel")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(suspend).toBeFocused();
    await suspend.click();
    const submit = dialog(page).getByRole("button", { name: "Suspend account" });
    await expect(submit).toBeDisabled();
    await page.getByLabel("Reason", { exact: true }).fill("Synthetic review");
    await shot(page, "suspend-dialog", false);
    await scan(page);
    await submit.evaluate((el) => {
      if (el instanceof HTMLButtonElement) {
        el.click();
        el.click();
      }
    });
    await expect(dialog(page).getByRole("button", { name: "Updating…" })).toBeDisabled();
    await expect(page.getByText("Synthetic account suspended.")).toBeVisible();
    await expect(button(page, "Reactivate account")).toBeFocused();
    await shot(page, "suspended");
    await page.getByRole("link", { name: "Back to users" }).click();
    const amber = directory(page).getByRole("row").filter({ hasText: "Amber Loom" });
    await expect(amber).toContainText("Suspended");
    await expect(page.locator("main dd")).toHaveText(["64", "52", "12"]);
    await first(page).click();
    await button(page, "Reactivate account").click();
    await page.getByLabel("Reason", { exact: true }).fill("Sample restored");
    await dialog(page).getByRole("button", { name: "Reactivate account" }).click();
    await expect(page.getByText("Synthetic account reactivated.")).toBeVisible();
    await page.getByRole("link", { name: "Back to users" }).click();
    await expect(amber).toContainText("Active");
    await expect(page.locator("main dd")).toHaveText(["64", "53", "11"]);
    expect(
      await page.evaluate(() =>
        [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter(
          (key) => key !== "fashion-theme",
        ),
      ),
    ).toEqual([]);
  });
  test("slow cancellation, no records, recoverable failure, unavailable details and failed write", async ({
    page,
  }) => {
    await list(page);
    await scenario(page).selectOption("slow");
    await expect(page.getByText("Loading users…")).toBeVisible();
    await shot(page, "loading");
    await scenario(page).selectOption("empty");
    await expect(page.getByText("No records yet")).toBeVisible();
    await scenario(page).selectOption("failure");
    await expect(page.getByText("Users unavailable")).toBeVisible();
    await shot(page, "error-retry");
    await scan(page);
    await button(page, "Try again").click();
    await expect(directory(page)).toBeVisible();
    await scenario(page).selectOption("unavailable");
    await first(page).click();
    await expect(page.getByText("User details unavailable")).toBeVisible();
    await scenario(page).selectOption("mutation");
    await button(page, "Suspend account").click();
    await page.getByLabel("Reason", { exact: true }).fill("Sample change");
    await dialog(page).getByRole("button", { name: "Suspend account" }).click();
    await expect(dialog(page).getByRole("alert")).toContainText("Status change failed");
    await button(page, "Cancel").click();
    await expect(button(page, "Suspend account")).toBeFocused();
    await expect(page.getByText("Active", { exact: true })).toBeVisible();
  });
}
