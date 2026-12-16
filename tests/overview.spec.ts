import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { modules } from "../src/config/navigation";
const mock = process.env.TEST_OVERVIEW === "mock";
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", (error) => messages.push(error.message));
  page.on("console", (m) => {
    if (
      m.type() === "error" ||
      /hydration|did not match|hydrated but|width.*height.*greater than 0/i.test(m.text())
    )
      messages.push(m.location().url.split("?")[0] + " " + m.text());
  });
  page.on("request", (r) => {
    if (new URL(r.url()).hostname !== "127.0.0.1" || r.url().includes("/api/"))
      messages.push("Unexpected request");
  });
  const response = await page.goto("/dashboard");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Overview" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
});
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([]);
});
async function scan(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect
    .soft(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]))
    .toEqual([]);
}
async function shot(page: Page, name: string, fullPage = true) {
  if (test.info().project.use.channel !== "chrome") return;
  if (name !== "chart-tooltip") await page.mouse.move(0, 0);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await page.screenshot({
    path: test.info().outputPath(name + ".png"),
    fullPage,
    animations: "disabled",
  });
}
async function links(page: Page) {
  const region = page
    .getByRole("heading", { name: "Quick access" })
    .locator("xpath=ancestor::section");
  for (const item of [
    modules.users,
    modules.wardrobes,
    modules.recognition,
    modules.recommendations,
    modules.analytics,
    modules.security,
  ]) {
    await expect(region.getByRole("link", { name: item.label })).toHaveAttribute(
      "href",
      item.href,
    );
  }
}
const charts = (page: Page) => page.locator(".recharts-wrapper");
const range = (page: Page) => page.getByRole("combobox", { name: "Date range" });
const scenario = (page: Page) => page.getByRole("combobox", { name: /Scenario/ });
const metrics = (page: Page) => page.getByRole("region", { name: "Overview metrics" });
async function ready(page: Page) {
  await expect(metrics(page)).toBeVisible();
  await expect(charts(page)).toHaveCount(5);
  await expect(page.locator(".recharts-area-curve").first()).toBeVisible();
}
if (!mock) {
  test("disabled mode exposes no preview controls or measurements", async ({ page }) => {
    await expect(page.getByText("Overview data disabled")).toBeVisible();
    await expect(metrics(page)).toHaveCount(0);
    await expect(charts(page)).toHaveCount(0);
    await expect(scenario(page)).toHaveCount(0);
    await expect(page.getByText("Not configured", { exact: true })).toHaveCount(4);
    await links(page);
    await shot(page, "disabled");
  });
} else {
  for (const theme of ["dark", "light"]) {
    test(theme + " charts, layout, sidebar and numerical alternatives", async ({ page }) => {
      await page.getByRole("radio", { name: theme }).check();
      await expect(page.locator("html")).toHaveClass(new RegExp(theme));
      await ready(page);
      await expect(page.getByText(/Synthetic data · Development preview/)).toBeVisible();
      await expect(page.getByText("Not configured", { exact: true })).toHaveCount(4);
      await links(page);
      for (const width of [1440, 1920, 1280, 1024, 768, 390, 320]) {
        await page.setViewportSize({ width, height: width >= 1024 ? 960 : 844 });
        await expect
          .poll(() =>
            page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
          )
          .toBeLessThanOrEqual(0);
        await expect
          .poll(() =>
            charts(page).evaluateAll((els) =>
              els.every(
                (el) =>
                  Math.abs(
                    el.getBoundingClientRect().width -
                      (el.closest(".recharts-responsive-container")?.getBoundingClientRect()
                        .width ?? 0),
                  ) < 3,
              ),
            ),
          )
          .toBe(true);
        if (width === 1440) {
          await shot(page, "desktop-" + theme + "-expanded");
          await scan(page);
          await page.getByRole("button", { name: "Collapse sidebar" }).click();
          await expect(page.getByRole("button", { name: "Expand sidebar" })).toBeVisible();
          if (theme === "dark") await shot(page, "desktop-dark-collapsed");
          await page.getByRole("button", { name: "Expand sidebar" }).click();
        }
        if (width === 390) await shot(page, "mobile-" + theme);
        if (width === 320) await scan(page);
      }
      const disclosures = page.locator("main summary");
      await expect(disclosures).toHaveCount(5);
      for (const trigger of await disclosures.all()) {
        await trigger.focus();
        await trigger.press("Enter");
        await expect(trigger.locator("..").getByRole("table")).toBeVisible();
      }
      await expect(
        page.getByRole("table", { name: "User activity" }).locator("tbody tr"),
      ).toHaveCount(30);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      ).toBeLessThanOrEqual(0);
    });
  }
  test("period metrics, tooltip, fresh read and snapshot invariants", async ({ page }) => {
    await ready(page);
    const values = metrics(page).locator("dd");
    const baseline = await values.allTextContents();
    const plot = charts(page).first();
    await plot.hover();
    await expect(plot.locator(".recharts-tooltip-wrapper")).toBeVisible();
    await shot(page, "chart-tooltip", false);
    await page.mouse.move(0, 0);
    for (const days of [7, 90]) {
      await range(page).selectOption(String(days));
      await ready(page);
      await expect(metrics(page)).toContainText("vs prior " + days + " days");
      const next = await values.allTextContents();
      for (const i of [0, 2]) expect(next[i]).toBe(baseline[i]);
      for (const i of [1, 3, 5]) expect(next[i]).not.toBe(baseline[i]);
      await expect(page.locator("main details").first().locator("tbody tr")).toHaveCount(days);
      if (days === 7) await shot(page, "range-7-days");
    }
    await page.getByRole("button", { name: "Refresh" }).click();
    await expect(page.getByText(/Refreshing overview/)).toBeVisible();
    await expect(page.getByText(/Data as of/)).toBeVisible();
    await expect(metrics(page)).not.toContainText(/NaN|Infinity/);
    expect(
      await page.evaluate(() =>
        Object.keys(localStorage).filter((key) => key !== "fashion-theme"),
      ),
    ).toEqual([]);
  });
  test("slow cancellation, empty, partial, unavailable and retry", async ({ page }) => {
    await ready(page);
    await scenario(page).selectOption("slow");
    await expect(page.getByText(/Loading overview/)).toBeVisible();
    await shot(page, "loading");
    await range(page).selectOption("7");
    await scenario(page).selectOption("empty");
    await expect(page.getByText("No data for this period")).toBeVisible();
    await expect(metrics(page)).toHaveCount(0);
    await shot(page, "empty");
    await scenario(page).selectOption("partial");
    await expect(page.getByText(/Saves unknown/)).toBeVisible();
    await scenario(page).selectOption("offline");
    await expect(page.getByText("Service breakdown · Unavailable")).toBeVisible();
    await scenario(page).selectOption("failure");
    await expect(page.getByText("Overview unavailable")).toBeVisible();
    await shot(page, "error-retry");
    await scan(page);
    await page.getByRole("button", { name: "Try again" }).click();
    await ready(page);
    await expect(page.getByText("Overview unavailable")).toHaveCount(0);
  });
}
