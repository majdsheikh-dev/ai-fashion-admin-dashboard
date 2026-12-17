import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { monitorPage } from "./diagnostics";
monitorPage();
const path = "/dashboard/wardrobes";
const detail = path + "/items/gmt_8cad31fe";
const mock = process.env.TEST_OVERVIEW === "mock";
const directory = (p: Page) => p.getByRole("table", { name: "Garment directory" });
const queue = (p: Page) => p.getByRole("table", { name: "Classification reviews" });
const dialog = (p: Page) => p.getByRole("dialog");
const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
const scenario = (p: Page) => p.getByRole("combobox", { name: /Scenario/ });
const link = (p: Page, name: string) => p.getByRole("link", { name, exact: true });
async function open(page: Page, url = path) {
  const r = await page.goto(url);
  expect(r?.status()).toBe(200);
  expect(r?.headers()["x-frame-options"]).toBe("DENY");
  expect(r?.headers()["content-security-policy"]).toContain("object-src 'none'");
  await expect(page.locator("header input[type=radio]:checked")).toHaveCount(1);
  if (mock) await expect(page.getByText("Synthetic data · Wardrobe sample")).toBeVisible();
}
async function scan(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect
    .soft(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]))
    .toEqual([]);
}
async function shot(page: Page, name: string, fullPage = true) {
  if (test.info().project.use.channel !== "chrome" || process.env.CAPTURE_WARDROBES !== "1")
    return;
  await page.mouse.move(0, 0);
  await page.screenshot({
    path: "docs/screenshots/phase-07/" + name + ".png",
    fullPage,
    animations: "disabled",
  });
}
test("nested wardrobe paths and unknown or malformed garment IDs are denied", async ({
  request,
}) => {
  for (const url of [
    path + "/items/gmt_ffffffff",
    path + "/items/invalid",
    path + "/items",
    path + "/taxonomy/extra",
    detail + "/extra",
    ...(mock ? [] : [detail]),
  ]) {
    const response = await request.get(url);
    expect(response.status(), url).toBe(404);
    expect(await response.text()).not.toContain("Planned module");
  }
});
if (!mock) {
  test("disabled mode cannot be overridden by a scenario URL", async ({ page }) => {
    for (const suffix of ["", "/review", "/taxonomy"]) {
      await open(page, path + suffix + "?scenario=normal");
      await expect(page.getByText("Wardrobe data disabled")).toBeVisible();
      await expect(scenario(page)).toHaveCount(0);
      await expect(page.locator("main table")).toHaveCount(0);
      if (!suffix) {
        await shot(page, "disabled");
        await scan(page);
      }
    }
  });
} else {
  for (const theme of ["light", "dark"])
    for (const group of ["records", "labels"]) {
      test(theme + " responsive wardrobe " + group + " and axe", async ({ page }) => {
        const views = group === "records" ? ["directory", "details"] : ["taxonomy", "review"];
        for (const view of views) {
          await page.setViewportSize({ width: 1440, height: 960 });
          await open(
            page,
            view === "directory" ? path : view === "details" ? detail : path + "/" + view,
          );
          await page.getByRole("radio", { name: theme }).check();
          await expect(page.locator("html")).toHaveClass(new RegExp(theme));
          const title =
            view === "directory"
              ? "Wardrobes"
              : view === "taxonomy"
                ? "Taxonomy"
                : view === "details"
                  ? "Garment details"
                  : "Review queue";
          await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
          const trail = page.getByRole("navigation", { name: "Breadcrumb" });
          if (view === "directory") await expect(trail).toHaveCount(0);
          else
            await expect(trail.locator("li")).toHaveText([
              "Overview",
              "Workspace",
              "Wardrobes",
              title,
            ]);
          await expect(page.locator('#desktop-sidebar a[aria-current="page"]')).toHaveAttribute(
            "href",
            path,
          );
          const target =
            view === "directory"
              ? directory(page)
              : view === "review"
                ? queue(page)
                : view === "taxonomy"
                  ? button(page, "Create entry")
                  : button(page, "Correct metadata");
          await expect(target).toBeVisible();
          for (const width of [1440, 1920, 1280, 1024, 768, 390, 320]) {
            await page.setViewportSize({ width, height: width >= 1024 ? 960 : 844 });
            await expect(target).toBeVisible();
            await expect
              .poll(
                () =>
                  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
                view + " " + width,
              )
              .toBeLessThanOrEqual(0);
            if (width === 1440) {
              if (view === "directory" || view === "details")
                await shot(page, view + "-" + theme);
              else if (theme === "light") await shot(page, view);
            }
            if (width === 390 && view === "directory") await shot(page, "mobile-" + theme);
            if (width === 320 && view === "directory") {
              await expect(page.getByText(/Scroll horizontally/)).toBeVisible();
              await expect(link(page, "Harbor Oxford shirt gmt_8cad31fe")).toBeInViewport({
                ratio: 0.1,
              });
            }
            if (width === 320 || width === 1440) await scan(page);
          }
        }
      });
    }
  test("provider filters, debounce, sort, keyboard pagination and list state on return", async ({
    page,
  }) => {
    await open(page);
    const table = directory(page);
    await expect(table.locator("tbody tr")).toHaveCount(10);
    const search = page.getByRole("searchbox", { name: "Search garments" });
    await search.fill("Harbor");
    await expect(page.getByText("Page 1 of 1 · 6 results")).toBeVisible();
    await button(page, "Filters (1)").click();
    await page.getByLabel("Color", { exact: true }).selectOption("tax_blue");
    await page.getByLabel("Season", { exact: true }).selectOption("tax_spring");
    await page.getByLabel("Occasion", { exact: true }).selectOption("tax_work");
    await page.getByLabel("Classification source").selectOption("model");
    await page.getByLabel("Category", { exact: true }).selectOption("tax_tops");
    await page.getByLabel("Review status").selectOption("pending");
    await expect(page.getByText("Page 1 of 1 · 1 result")).toBeVisible();
    await expect(table).toContainText("Harbor Oxford shirt");
    await shot(page, "filtered");
    await search.fill("unknown garment");
    await expect(page.getByText("No matching results")).toBeVisible();
    await shot(page, "empty-results");
    await button(page, "Clear filters").click();
    await expect(table.locator("tbody tr")).toHaveCount(10);
    await button(page, "Columns").click();
    await page.getByRole("menuitemcheckbox", { name: "Seasons" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("columnheader", { name: "Seasons" })).toBeVisible();
    await page.getByLabel("Review status").selectOption("pending");
    await button(page, "Garment").press("Enter");
    await expect(table.locator('th[aria-sort="ascending"]')).toHaveText("Garment");
    await button(page, "Next page").press("Enter");
    await expect(page.getByText(/Page 2 of 3/)).toBeVisible();
    const first = table.locator("tbody tr").first().getByRole("link").first();
    const name = await first.innerText();
    await first.press("Enter");
    await expect(page.getByRole("heading", { name: "Garment details" })).toBeVisible();
    await link(page, "Back to directory").click();
    await expect(page.getByLabel("Review status")).toHaveValue("pending");
    await expect(page.getByText(/Page 2 of 3/)).toBeVisible();
    await expect(table.locator('th[aria-sort="ascending"]')).toHaveText("Garment");
    expect(await first.innerText()).toBe(name);
    await button(page, "Refresh").click();
    await expect(button(page, "Refresh")).toBeEnabled();
  });
  test("taxonomy creation, scoped duplicates, rename, archive, restore and reset", async ({
    page,
  }) => {
    await open(page, path + "/taxonomy");
    await button(page, "Colors").click();
    await button(page, "Create entry").click();
    const label = page.getByLabel("Display label");
    await expect(label).toBeFocused();
    await label.fill("ocean   BLUE");
    await expect(dialog(page).getByRole("alert")).toContainText("already exists");
    await expect(button(page, "Confirm creation")).toBeDisabled();
    await label.fill("Glacier");
    const hex = page.getByLabel("Hex color (optional)");
    await hex.fill("invalid");
    await expect(button(page, "Confirm creation")).toBeDisabled();
    await hex.fill("#A0B2CD");
    await shot(page, "taxonomy-create", false);
    await scan(page);
    await button(page, "Confirm creation").click();
    const item = (name: string) => page.getByRole("listitem", { name, exact: true });
    await item("Glacier").getByRole("button", { name: "Rename" }).click();
    await label.fill("Glacier mist");
    await button(page, "Confirm rename").click();
    const row = item("Glacier mist");
    await row.getByRole("button", { name: "Archive" }).click();
    await shot(page, "archive", false);
    await button(page, "Confirm archive").click();
    await expect(row).toContainText("Archived");
    await row.getByRole("button", { name: "Restore" }).click();
    await button(page, "Confirm restore").click();
    await expect(row).toContainText("Active");
    await link(page, "Directory").click();
    await expect(directory(page)).toBeVisible();
    await button(page, "Filters").click();
    await expect(page.getByLabel("Color", { exact: true })).toContainText("Glacier mist");
    await page.reload();
    await button(page, "Filters").click();
    await expect(page.getByLabel("Color", { exact: true })).not.toContainText("Glacier mist");
  });
  async function correct(page: Page) {
    await button(page, "Correct metadata").click();
    await dialog(page).getByLabel("Category", { exact: true }).selectOption("tax_outer");
    await dialog(page).getByLabel("Subcategory").selectOption("tax_coat");
    await dialog(page).getByLabel("Review reason").fill("Sample label review");
  }
  test("queue confirmation, return, cancellation, correction and cache consistency", async ({
    page,
  }) => {
    await open(page, path + "/review");
    await expect(page.getByText("Page 1 of 3 · 29 results")).toBeVisible();
    await link(page, "Review Harbor Oxford shirt").click();
    const confirm = button(page, "Confirm classification");
    await confirm.click();
    await dialog(page).getByLabel("Review reason").fill("Sample confirmed");
    await dialog(page).getByRole("button", { name: "Confirm classification" }).click();
    await expect(page.getByText("Review saved. Classification confirmed.")).toBeVisible();
    await button(page, "Return for review").click();
    await dialog(page).getByLabel("Review reason").fill("Sample needs review");
    await dialog(page).getByRole("button", { name: "Return for review" }).click();
    await expect(page.getByText("Returned for review.")).toBeVisible();
    await correct(page);
    await page.keyboard.press("Escape");
    await expect(button(page, "Correct metadata")).toBeFocused();
    await expect(page.getByText(/Version 3/)).toBeVisible();
    await correct(page);
    await shot(page, "correction", false);
    await scan(page);
    await button(page, "Confirm correction").evaluate((el) => {
      if (el instanceof HTMLButtonElement) {
        el.click();
        el.click();
      }
    });
    await expect(button(page, "Saving…")).toBeDisabled();
    await expect(page.getByText("Review saved. Metadata corrected.")).toBeVisible();
    await expect(page.getByText(/Version 4/)).toBeVisible();
    await expect(page.getByRole("row", { name: /Category Tops/ })).toContainText("Outerwear");
    await shot(page, "corrected");
    await link(page, "Back to review queue").click();
    await expect(queue(page)).not.toContainText("Harbor Oxford shirt");
    await expect(page.getByText("Page 1 of 3 · 28 results")).toBeVisible();
    await page.getByLabel("Review status").selectOption("corrected");
    await expect(queue(page)).toContainText("Harbor Oxford shirt");
    await link(page, "Directory").click();
    await expect(directory(page).locator("tbody tr").first()).toContainText("Outerwear");
    await expect(page.locator("main dd")).toHaveText(["48", "43", "28"]);
    expect(
      await page.evaluate(() =>
        [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter(
          (key) => key !== "fashion-theme",
        ),
      ),
    ).toEqual([]);
  });
  test("fail once, retry, partial metadata, unavailable detail, slow and empty scenarios", async ({
    page,
  }) => {
    await open(page);
    await expect(directory(page)).toBeVisible();
    await scenario(page).selectOption("slow");
    await expect(page.getByText("Loading wardrobe…")).toBeVisible();
    await shot(page, "loading");
    await scenario(page).selectOption("empty");
    await expect(page.getByText("No records yet")).toBeVisible();
    await scenario(page).selectOption("failure");
    await expect(page.getByText("Wardrobe unavailable")).toBeVisible();
    await shot(page, "error-retry");
    await button(page, "Try again").click();
    await expect(directory(page)).toBeVisible();
    await scenario(page).selectOption("partial");
    await expect(directory(page).locator("tbody tr").first()).toContainText("Unknown");
    await link(page, "Details for Harbor Oxford shirt").click();
    await expect(button(page, "Correct metadata")).toBeVisible();
    await expect(button(page, "Confirm classification")).toHaveCount(0);
    await scenario(page).selectOption("missing");
    await expect(page.getByText("Garment not found")).toBeVisible();
  });
  test("recoverable failure and version conflict preserve valid state", async ({ page }) => {
    await open(page, detail);
    await scenario(page).selectOption("conflict");
    await correct(page);
    await button(page, "Confirm correction").click();
    await expect(dialog(page).getByRole("alert")).toContainText("Version conflict");
    await shot(page, "conflict", false);
    await button(page, "Cancel").click();
    await expect(page.getByText(/Version 1/)).toBeVisible();
    await button(page, "Refresh").click();
    await expect(button(page, "Refresh")).toBeEnabled();
    await scenario(page).selectOption("mutation");
    await correct(page);
    await button(page, "Confirm correction").click();
    await expect(dialog(page).getByRole("alert")).toContainText("Change failed");
    await button(page, "Confirm correction").click();
    await expect(page.getByText(/Version 2/)).toBeVisible();
  });
}
