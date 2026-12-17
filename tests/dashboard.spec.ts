import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { destinations, modules, type Destination } from "../src/config/navigation";

import { monitorPage } from "./diagnostics";
monitorPage();
const nav = (page: Page) => page.getByRole("navigation", { name: "Dashboard", exact: true });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function visit(page: Page, path: string) {
  const response = await page.goto(path);
  expect(response?.status(), path).toBe(200);
  // The server renders every theme choice unchecked. Wait for the interactive shell
  // before changing viewport, navigating again or exercising keyboard shortcuts.
  await expect(page.locator("header input[type=radio]:checked")).toHaveCount(1);
}
async function open(page: Page, scheme: "light" | "dark") {
  await visit(page, modules.overview.href);
  await page.getByRole("radio", { name: scheme }).check();
  await expect(page.locator("html")).toHaveClass(new RegExp(scheme));
}
async function checkPage(page: Page, item: Destination) {
  await expect(page).toHaveURL(item.href);
  await expect(
    page.getByRole("heading", { level: 1, name: item.label, exact: true }),
  ).toBeVisible();
  if (item === modules.overview) {
    await expect(page.getByRole("heading", { name: "Quick access" })).toBeVisible();
    await expect(page.getByText("Planned module")).toHaveCount(0);
  } else if (item === modules.users) {
    await expect(page.getByText("Planned module")).toHaveCount(0);
    await expect(page.getByText(/User data disabled|Synthetic data · User/)).toBeVisible();
  } else if (item === modules.wardrobes) {
    await expect(page.getByText("Planned module")).toHaveCount(0);
    await expect(
      page.getByText(/Wardrobe data disabled|Synthetic data · Wardrobe/),
    ).toBeVisible();
  } else if (
    item === modules.weather ||
    item === modules.feedback ||
    item === modules.notifications
  ) {
    await expect(
      page.getByText(/Operations data disabled|Synthetic data · Local preview/),
    ).toBeVisible();
    await expect(page.getByText("Planned module")).toHaveCount(0);
  } else if (item.group !== "AI Services") {
    await expect(
      page.getByText(new RegExp(item.group + " data disabled|Synthetic data · " + item.group)),
    ).toBeVisible();
    await expect(page.getByText("Planned module")).toHaveCount(0);
  } else await expect(page.getByText("Planned module", { exact: true })).toBeVisible();
  const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(crumbs.locator("li")).toHaveText([
    ...(item === modules.overview ? [] : ["Overview"]),
    item.group,
    item.label,
  ]);
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText(item.label);
  if (await nav(page).isVisible()) {
    await expect(nav(page).locator('[aria-current="page"]')).toHaveAttribute("href", item.href);
  }
}
async function snapshot(page: Page, name: string) {
  if (test.info().project.use.channel !== "chrome") return;
  await page.mouse.move(0, 0);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await page.screenshot({
    path: test.info().outputPath(`${name}.png`),
    animations: "disabled",
    fullPage: name.startsWith("desktop"),
  });
}
async function audit(page: Page, name: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect
    .soft(
      violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
      name,
    )
    .toEqual([]);
}

for (const scheme of ["dark", "light"] as const) {
  test(
    scheme + " navigation covers the full map, nested reload, header and account preview",
    async ({ page }) => {
      await open(page, scheme);
      await expect(nav(page).getByRole("link")).toHaveCount(15);
      for (const item of destinations) {
        await nav(page).getByRole("link", { name: item.label, exact: true }).click();
        await checkPage(page, item);
      }
      await page.getByRole("banner").getByRole("link", { name: "Notifications" }).click();
      await checkPage(page, modules.notifications);
      await button(page, "Development account preview").click();
      await expect(page.getByText("Development only. No active session.")).toBeVisible();
      await page.getByRole("menuitem", { name: "Settings" }).click();
      await checkPage(page, modules.settings);
      await visit(page, modules.recommendations.href);
      await page.reload();
      await expect(page.locator("header input[type=radio]:checked")).toHaveCount(1);
      await checkPage(page, modules.recommendations);
      await expect(page.getByRole("radio", { name: scheme })).toBeChecked();
      await page
        .getByRole("navigation", { name: "Breadcrumb" })
        .getByRole("link", { name: "Overview" })
        .click();
      await checkPage(page, modules.overview);
    },
  );

  for (const [layout, widths] of [
    ["desktop", [1440, 1920, 1280, 1024]],
    ["mobile", [768, 390, 320]],
  ] as const)
    test(
      scheme + " layout, expanded and collapsed navigation, mobile drawer and axe · " + layout,
      async ({ page }) => {
        await open(page, scheme);
        for (const width of widths) {
          const desktop = width >= 1024;
          await page.setViewportSize({ width, height: desktop ? 960 : 844 });
          await expect(
            button(page, desktop ? "Collapse sidebar" : "Open navigation"),
          ).toBeVisible();
          await checkPage(page, modules.overview);
          await checkSize(page);
          if (width === 1440) {
            await snapshot(page, "desktop-" + scheme + "-expanded");
            await audit(page, "expanded");
            await button(page, "Collapse sidebar").click();
            await expect(button(page, "Expand sidebar")).toHaveAttribute(
              "aria-expanded",
              "false",
            );
            await checkSize(page);
            if (scheme === "dark") await snapshot(page, "desktop-dark-collapsed");
            await audit(page, "collapsed");
            const users = nav(page).getByRole("link", { name: "Users" });
            await users.focus();
            await expect(page.getByRole("tooltip")).toHaveText("Users");
            await users.press("Enter");
            await checkPage(page, modules.users);
            await expect(button(page, "Expand sidebar")).toBeVisible();
            await button(page, "Expand sidebar").click();
            await expect(button(page, "Collapse sidebar")).toHaveAttribute(
              "aria-expanded",
              "true",
            );
            await nav(page).getByRole("link", { name: "Overview" }).click();
            await checkPage(page, modules.overview);
          }
          if (!desktop) {
            if (width === 390 && scheme === "light") await snapshot(page, "mobile-light");
            const opener = button(page, "Open navigation");
            await opener.click();
            const modal = page.getByRole("dialog", { name: "Navigation" });
            const close = button(page, "Close navigation");
            await expect(close).toBeFocused();
            await expect(nav(page).getByRole("link")).toHaveCount(15);
            if (width === 390) {
              if (scheme === "dark") await snapshot(page, "mobile-dark-drawer");
              await audit(page, "drawer");
            }
            await page.keyboard.press("Shift+Tab");
            await expect(modal.locator(":focus")).toHaveCount(1);
            await page.keyboard.press("Escape");
            await expect(opener).toBeFocused();
            await opener.click();
            await nav(page).getByRole("link", { name: "Settings" }).click();
            await expect(modal).toBeHidden();
            await checkPage(page, modules.settings);
            await checkSize(page);
            await visit(page, modules.overview.href);
            await expect(opener).toBeVisible();
          }
          await visit(page, modules.recommendations.href);
          await checkPage(page, modules.recommendations);
          await checkSize(page);
          if (width === 1440 && scheme === "light")
            await snapshot(page, "nested-recommendations");
          if (width === 320) await audit(page, "narrow nested");
          await visit(page, modules.overview.href);
        }
      },
    );

  test(
    scheme + " keyboard search, focus, shortcuts and safe destinations",
    async ({ page }) => {
      await open(page, scheme);
      const trigger = page.getByRole("button", { name: /^Search modules/ });
      await trigger.click();
      const search = page.getByRole("combobox", { name: "Search modules" });
      await expect(search).toBeFocused();
      await search.fill("https://example.com");
      await expect(page.getByRole("status")).toContainText("No modules found");
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(modules.overview.href);
      await search.fill("ai services");
      await expect(page.getByRole("option")).toHaveCount(3);
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("option", { selected: true })).toContainText(
        "Outfit Recommendations",
      );
      if (scheme === "dark") await snapshot(page, "navigation-search");
      await audit(page, "search");
      await page.keyboard.press("ArrowUp");
      await page.keyboard.press("Enter");
      await checkPage(page, modules.recognition);
      await trigger.focus();
      await page.keyboard.press("Control+k");
      await expect(search).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(button(page, "Close search")).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(search).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      await page.keyboard.press("Meta+k");
      await search.fill("forecast");
      await page.keyboard.press("Enter");
      await checkPage(page, modules.weather);
      await visit(page, "/dashboard");
      await button(page, "Browse modules").click();
      await expect(search).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(button(page, "Browse modules")).toBeFocused();
    },
  );
}

async function checkSize(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
  const overlap = await page.locator("header").evaluate((header) => {
    const controls = Array.from(header.querySelectorAll("button,a,input"))
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0);
    return controls.some((a, i) =>
      controls
        .slice(i + 1)
        .some(
          (b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top,
        ),
    );
  });
  expect(overlap).toBe(false);
}

test("skip link, mobile theme change and direct unknown path rejection", async ({
  page,
  request,
}) => {
  await visit(page, "/dashboard");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await skip.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.setViewportSize({ width: 320, height: 680 });
  await button(page, "Open navigation").click();
  await page.getByRole("radio", { name: "Dark" }).check();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.keyboard.press("Escape");
  for (const path of [
    "/dashboard/unknown",
    "/dashboard/ai",
    "/dashboard/ai/recommendations/other",
    "/dashboard/users-extra",
  ]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(404);
    expect(await res.text()).not.toContain("Planned module");
  }
});
