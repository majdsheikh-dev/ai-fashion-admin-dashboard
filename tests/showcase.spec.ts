import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

const route = "/design-system";
const sections = ["Components", "Typography", "Feedback", "Cards & states"];

const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", (error) => messages.push(error.message));
  page.on("console", (message) => {
    if (
      message.type() === "error" ||
      /hydration|did not match|hydrated but/i.test(message.text())
    )
      messages.push(message.text());
  });
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith("http") && url.hostname !== "127.0.0.1")
      messages.push("External request to " + url.hostname);
  });
  const response = await page.goto(route);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
});
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([]);
});

test("variants are interactive and disabled examples ignore clicks", async ({ page }) => {
  for (const name of ["Primary", "Secondary", "Outline", "Ghost", "Delete", "Small", "Link"]) {
    const button = page.getByRole("button", { name, exact: true });
    await button.click();
    await expect(
      page.getByText(name + " button preview", { exact: true }).first(),
    ).toBeVisible();
  }
  for (const name of ["Disabled", "Loading"]) {
    const button = page.getByRole("button", { name, exact: true });
    await expect(button).toBeDisabled();
    await button.evaluate((element) => (element as HTMLButtonElement).click());
  }
  await expect(page.getByText("Link button preview", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Dismiss notification" }).click();
  const bookmark = page.getByRole("button", { name: "Bookmark example" });
  await bookmark.focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Space");
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");
});

test("accessible fields, keyboard selection, reset and menu navigation", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Sample name" });
  await input.fill("Test sample");
  await page.keyboard.press("Tab");
  const select = page.getByRole("combobox", { name: "Category" });
  await expect(select).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("option", { name: "Clothing" })).toBeFocused();
  await expect(page.locator("main")).toHaveJSProperty("inert", true);
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Footwear" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(select).toHaveText("Footwear");
  await expect(select).toBeFocused();
  await expect(page.locator("main")).toHaveJSProperty("inert", false);
  await page.getByRole("textbox", { name: "Description" }).fill("Example");
  for (const control of [
    page.getByRole("checkbox", { name: "Include details" }),
    page.getByRole("switch", { name: "Live preview" }),
  ]) {
    await control.focus();
    await page.keyboard.press("Space");
    await expect(control).not.toBeChecked();
  }
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(input).toHaveValue("");
  await expect(select).toHaveText("Select category");
  await expect(page.getByRole("switch")).toBeChecked();
  const menu = page.getByRole("button", { name: "More actions" });
  await menu.press("Enter");
  await expect(page.getByRole("menuitem").first()).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem").last()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
});

test("modal and confirmation trap focus and restore their triggers", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open dialog" });
  await trigger.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Sample details" });
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole("button", { name: "Close dialog" });
  await expect(close).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  const confirm = page.getByRole("button", { name: "Confirm action" });
  await confirm.click();
  const alert = page.getByRole("alertdialog", { name: "Discard sample?" });
  await expect(alert.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(confirm).toBeFocused();
  await confirm.click();
  await alert.getByRole("button", { name: "Discard" }).click();
  await expect(alert).not.toBeVisible();
  await expect(
    page.getByText("Discard preview complete", { exact: true }).first(),
  ).toBeVisible();
});

test("theme follows the system, persists an override and updates swatches", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("radio", { name: "Light" }).check();
  await expect(page.getByText("#7948ED")).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);
  await expect(page.getByRole("radio", { name: "Light" })).toBeChecked();
  await page.keyboard.press("Tab");
  await page.getByRole("radio", { name: "Light" }).press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
  await expect(page.getByText("#8B5CF6")).toBeVisible();
  await page.getByRole("radio", { name: "System" }).check();
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveClass(/light/);
});

test("badges, keyboard tabs, alerts and recoverable states", async ({ page }) => {
  for (const label of ["Active", "Pending", "Failed", "In review", "Inactive", "Draft"])
    await expect(page.getByText(label, { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Components" }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Typography" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tabpanel").getByRole("alert")).toContainText(
    "could not be saved",
  );
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("status").filter({ hasText: "Loading example" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "No examples yet" })).toBeVisible();
  await expect(page.getByRole("tabpanel").getByRole("alert")).toContainText(
    "Unable to load sample",
  );
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByText("Sample restored.")).toBeVisible();
});

async function checkContrastAndSemantics(page: Page, location: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect
    .soft(
      violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
      location,
    )
    .toEqual([]);
}

for (const scheme of ["light", "dark"] as const) {
  test(scheme + " theme responsive layout and screenshots", async ({ page }) => {
    await page.getByRole("radio", { name: scheme }).check();
    await expect(page.locator("html")).toHaveClass(new RegExp(scheme));
    await page.mouse.move(0, 0);
    for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 960 });
      for (const name of sections) {
        await page.getByRole("tab", { name }).click();
        await page.mouse.move(0, 0);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect.soft(overflow, `${name} at ${width}px`).toBeLessThanOrEqual(0);
        if (name === "Components" && (width === 390 || width === 1440)) {
          await page.screenshot({
            fullPage: true,
            animations: "disabled",
            path: test
              .info()
              .outputPath(`${width === 390 ? "mobile" : "desktop"}-${scheme}.png`),
          });
        }
      }
    }
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(new RegExp(scheme));
    for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 844 });
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
          "home " + width,
        )
        .toBeLessThanOrEqual(0);
    }
  });
  test(scheme + " theme axe checks", async ({ page }) => {
    await page.getByRole("radio", { name: scheme }).check();
    for (const name of sections) {
      await page.getByRole("tab", { name }).click();
      await page.mouse.move(0, 0);
      await checkContrastAndSemantics(page, name);
    }
    await page.getByRole("tab", { name: "Components" }).click();
    for (const name of ["Open dialog", "Confirm action"]) {
      await page.getByRole("button", { name }).click();
      await checkContrastAndSemantics(page, name);
      await page.keyboard.press("Escape");
    }
    await page.setViewportSize({ width: 320, height: 844 });
    await checkContrastAndSemantics(page, "narrow components");
    await page.getByRole("combobox", { name: "Category" }).click();
    await checkContrastAndSemantics(page, "category options");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "More actions" }).click();
    await checkContrastAndSemantics(page, "actions menu");
    await page.keyboard.press("Escape");
    await page.goto("/");
    await checkContrastAndSemantics(page, "foundation");
  });
}
