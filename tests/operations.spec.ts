import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { monitorPage } from "./diagnostics";
monitorPage();
const mock = process.env.TEST_OVERVIEW === "mock";
const paths = ["weather", "feedback", "notifications"];
const btn = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
async function shot(p: Page, name: string, fullPage = false) {
  if (process.env.CAPTURE_OPS === "1" && test.info().project.use.channel === "chrome")
    await p.screenshot({
      path: "docs/screenshots/phase-09-1/" + name + ".png",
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
test("reject nested operations", async ({ request }) => {
  for (const k of paths)
    for (const id of ["bad", "nt_ffffffff"])
      expect((await request.get("/dashboard/" + k + "/" + id)).status()).toBe(404);
});
if (!mock)
  test("disabled operations", async ({ page: p }) => {
    for (const k of paths) {
      await visit(p, k + "?scenario=normal");
      await expect(p.getByText("Operations data disabled")).toBeVisible();
      await expect(p.getByLabel("Scenario")).toHaveCount(0);
      if (k === "weather") await shot(p, "disabled");
      await scan(p);
    }
  });
else {
  for (const k of paths)
    for (const theme of ["light", "dark"])
      test(k + " " + theme + " responsive", async ({ page: p }) => {
        await visit(p, k);
        await p.getByRole("radio", { name: theme }).check();
        await expect(p.locator("html")).toHaveClass(new RegExp(theme));
        await expect(
          p.locator(k === "weather" ? ".recharts-bar" : "tbody tr").first(),
        ).toBeVisible();
        for (const width of [1440, 1920, 1280, 1024, 768, 390, 320]) {
          await p.setViewportSize({ width, height: width > 900 ? 960 : 844 });
          await expect
            .poll(() => p.evaluate(() => document.documentElement.scrollWidth - innerWidth))
            .toBeLessThanOrEqual(0);
          if (width === 1440 || width === 390)
            await shot(p, k + (width === 390 ? "-mobile-" : "-") + theme, true);
          if (width === 320 || width === 1440) await scan(p);
        }
      });
  for (const theme of ["light", "dark"])
    test("mobile dialogs " + theme, async ({ page: p }) => {
      for (const k of ["feedback", "notifications"]) {
        await p.setViewportSize({ width: 1280, height: 940 });
        await visit(p, k);
        await p.getByRole("radio", { name: theme }).check();
        const trigger = btn(p, k === "feedback" ? "Saved outfits disappear · 1" : "New draft");
        await trigger.press("Enter");
        const dialog = p.getByRole("dialog");
        await expect(btn(p, k === "feedback" ? "Confirm status" : "Save draft")).toBeVisible();
        if (k === "notifications") {
          await p.getByLabel("Title", { exact: true }).fill("Seasonal guide");
          await p.getByLabel("Message", { exact: true }).fill("Explore new outfit ideas.");
          await p.getByLabel(/Schedule UTC/).fill("2027-03-14T02:30");
          await expect(dialog).toContainText("14 Mar 2027, 02:30 UTC");
        }
        for (const width of [768, 390, 320]) {
          await p.setViewportSize({ width, height: width === 320 ? 420 : 800 });
          await expect
            .poll(() => dialog.evaluate((el) => el.scrollWidth - el.clientWidth))
            .toBeLessThanOrEqual(1);
          await btn(p, "Close").focus();
          await expect(btn(p, "Close")).toBeInViewport();
          await p.keyboard.press("Tab");
          await expect(
            btn(p, k === "feedback" ? "Confirm status" : "Save draft"),
          ).toBeFocused();
          await expect(
            btn(p, k === "feedback" ? "Confirm status" : "Save draft"),
          ).toBeInViewport();
          if (width === 320) await scan(p);
        }
        await p.keyboard.press("Escape");
        await expect(trigger).toBeFocused();
      }
    });
  test("weather range, alternative and scenarios", async ({ page: p }) => {
    await visit(p, "weather");
    await p.getByRole("combobox", { name: "Range", exact: true }).selectOption("14");
    await p.getByText("Daily data").click();
    await expect(p.locator("details tbody tr")).toHaveCount(14);
    await shot(p, "configuration");
    for (const [v, t] of [
      ["Slow", "Loading metrics"],
      ["Empty", "No requests recorded"],
      ["Partial", "Unavailable"],
      ["Provider failure", "Metrics unavailable"],
    ] as const) {
      await p.getByLabel("Scenario").selectOption(v);
      await expect(p.getByText(t).first()).toBeVisible();
      if (v === "Slow") await shot(p, "loading");
      if (v === "Provider failure") await shot(p, "error");
    }
    await btn(p, "Try again").click();
    await expect(p.locator(".recharts-bar").first()).toBeVisible();
  });
  test("feedback search, actions, recovery", async ({ page: p }) => {
    await visit(p, "feedback");
    const search = p.getByRole("searchbox", { name: "Search records" });
    await search.fill("nomatch");
    await expect(search).toHaveValue("nomatch");
    await expect(p.getByText("No matching results")).toBeVisible();
    await shot(p, "empty");
    await btn(p, "Clear filters").first().click();
    await btn(p, "Next page").click();
    await btn(p, "Previous page").click();
    const first = btn(p, "Saved outfits disappear · 1");
    await first.press("Enter");
    await expect(btn(p, "Confirm status")).toBeVisible();
    await shot(p, "case");
    await scan(p);
    await p.getByLabel("New status").focus();
    await shot(p, "status");
    await btn(p, "Confirm status").click();
    await expect(p.getByText(/Saved locally/)).toContainText("In review");
    for (const action of ["Priority", "Internal note", "Response draft"]) {
      await first.click();
      await p.getByRole("combobox", { name: "Action", exact: true }).selectOption(action);
      if (action !== "Priority") await p.getByRole("textbox").last().fill("Sample response");
      if (action === "Response draft") await shot(p, "response");
      await btn(p, "Confirm " + action.toLowerCase()).click();
      await expect(p.getByRole("dialog")).toHaveCount(0);
    }
    for (const v of ["Missing detail", "Mutation failure", "Version conflict"]) {
      await p.getByLabel("Scenario").selectOption(v);
      await first.click();
      if (v === "Missing detail") await expect(p.getByText("Record unavailable")).toBeVisible();
      else {
        await btn(p, "Confirm status").click();
        await expect(p.getByRole("alert")).toContainText(
          v === "Mutation failure" ? "Change failed" : "Version conflict",
        );
      }
      await btn(p, "Close").click();
    }
  });
  test("notification compose edit schedule cancel", async ({ page: p }) => {
    await visit(p, "notifications");
    await btn(p, "New draft").click();
    const title = p.getByLabel("Title", { exact: true });
    await title.fill("Sample update");
    await p.getByLabel("Message", { exact: true }).fill("Your seasonal guide is ready.");
    await p.getByLabel(/Schedule UTC/).fill("2027-01-03T12:30");
    await shot(p, "composer");
    await scan(p);
    await p.setViewportSize({ width: 390, height: 844 });
    await btn(p, "Save draft").scrollIntoViewIfNeeded();
    await shot(p, "preview");
    await btn(p, "Save draft").click();
    await p.setViewportSize({ width: 1280, height: 940 });
    await btn(p, "Sample update").click();
    await title.fill("Sample announcement");
    await btn(p, "Save draft").click();
    const row = btn(p, "Sample announcement");
    await row.click();
    await btn(p, "Schedule preview").click();
    await expect(p.getByRole("dialog")).toContainText("03 Jan 2027, 12:30 UTC");
    await shot(p, "schedule");
    await btn(p, "Confirm schedule").click();
    await expect(p.getByText(/Saved locally/)).toContainText("Scheduled preview");
    await row.click();
    await btn(p, "Cancel schedule").click();
    await btn(p, "Confirm cancel schedule").click();
    await expect(p.getByText(/Saved locally/)).toContainText("Cancelled preview");
    await p.getByLabel("Status", { exact: true }).selectOption("Draft");
    await expect(row).toHaveCount(0);
  });
}
