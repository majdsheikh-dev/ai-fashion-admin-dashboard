import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { authRoutes } from "./auth-routes.mts";

const samples = [
  "preview@example.invalid",
  "test-only-passphrase",
  "001234",
  "TEST-ONLY",
] as const;
const issues = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const errors: string[] = [];
  issues.set(page, errors);
  const containsValue = (value: string) =>
    samples.some(
      (sample) => value.includes(sample) || value.includes(encodeURIComponent(sample)),
    );
  page.on("pageerror", () => errors.push("runtime error"));
  page.on("console", (m) => {
    if (
      m.type() === "error" ||
      /hydration|did not match|hydrated but/i.test(m.text()) ||
      containsValue(m.text())
    )
      errors.push("console " + m.type() + " " + m.location().url.split("?")[0]);
  });
  page.on("request", (r) => {
    if (
      r.method() !== "GET" ||
      new URL(r.url()).hostname !== "127.0.0.1" ||
      containsValue(r.url() + (r.postData() ?? ""))
    )
      errors.push("unexpected request");
  });
  page.on("framenavigated", (f) => {
    if (containsValue(f.url()) || f.url().includes("/dashboard"))
      errors.push("unexpected navigation");
  });
});
test.afterEach(async ({ page }) => {
  const stored = await page.evaluate(() =>
    JSON.stringify([localStorage, sessionStorage, document.cookie]),
  );
  const cookies = await page.context().cookies();
  expect(samples.some((v) => stored.includes(v) || JSON.stringify(cookies).includes(v))).toBe(
    false,
  );
  expect(issues.get(page)).toEqual([]);
});

async function scan(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect
    .soft(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]))
    .toEqual([]);
}
async function capture(page: Page, name: string) {
  if (test.info().project.use.channel !== "chrome") return;
  await page.mouse.move(0, 0);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await page.screenshot({
    path: test.info().outputPath(name + ".png"),
    animations: "disabled",
    fullPage: true,
  });
}
for (const [path, title] of Object.entries(authRoutes)) {
  test(path + " responsive, theme persistence and axe", async ({ page }) => {
    const r = await page.goto(path);
    expect(r?.status()).toBe(200);
    expect(r?.headers()["x-frame-options"]).toBe("DENY");
    await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
    for (const theme of ["dark", "light"]) {
      await page.getByRole("radio", { name: theme }).check();
      await page.reload();
      await expect(page.getByRole("radio", { name: theme })).toBeChecked();
      await expect(page.locator("html")).toHaveClass(new RegExp(theme));
      await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
      await expect(page.getByText("Development preview")).toBeVisible();
      for (const width of [1440, 1920, 1280, 1024, 768, 390, 320]) {
        await page.setViewportSize({ width, height: width >= 1024 ? 960 : 844 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
          theme + " " + width,
        ).toBeLessThanOrEqual(0);
        if (path === "/login" && (width === 1440 || width === 390))
          await capture(page, (width === 1440 ? "desktop" : "mobile") + "-login-" + theme);
        if (path !== "/login" && width === 1280 && theme === "light")
          await capture(page, path.slice(1));
        if (width === (theme === "dark" ? 1440 : 320)) await scan(page);
      }
    }
    if (["/account-locked", "/session-expired", "/access-denied"].includes(path)) {
      await expect(page.getByRole("main").getByRole("status")).toBeVisible();
      await page.getByRole("link", { name: "Back to sign in" }).click();
      await expect(page).toHaveURL("/login");
    }
  });
}

const input = (page: Page, id: string) => page.locator("#" + id);
const submit = (page: Page) => page.locator('button[type="submit"]');
async function unavailable(page: Page, path: string, result: string) {
  await submit(page).click();
  await expect(submit(page)).toContainText("Checking format");
  await expect(page.getByText(result, { exact: false })).toBeVisible();
  await expect(page).toHaveURL(path);
  for (const field of await page.locator("form input").all())
    await expect(field).toHaveValue("");
}
test("login errors, keyboard visibility, unavailable state and recovery navigation", async ({
  page,
}) => {
  await page.goto("/login");
  await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
  const email = input(page, "email"),
    password = input(page, "password");
  await expect(email).toHaveAttribute("autocomplete", "username");
  await expect(password).toHaveAttribute("autocomplete", "current-password");
  await email.fill("invalid");
  await email.press("Enter");
  await expect(email).toBeFocused();
  await expect(email).toHaveAccessibleDescription("Enter a valid email address.");
  await expect(page.locator('form [role="alert"]')).toHaveCount(2);
  await email.clear();
  await submit(page).click();
  await capture(page, "login-validation");
  await scan(page);
  await email.fill(samples[0]);
  await email.press("Tab");
  await expect(password).toBeFocused();
  await password.fill(samples[1]);
  await password.press("Tab");
  await page.keyboard.press("Enter");
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Hide password" }).click();
  await expect(password).toHaveAttribute("type", "password");
  await unavailable(page, "/login", "Authentication is unavailable");
  await scan(page);
  await password.fill(samples[1]);
  await page.getByText("Forgot password?").click();
  await expect(page).toHaveURL("/forgot-password");
  await expect(page.getByRole("heading", { name: "Forgot password?" })).toBeVisible();
  await input(page, "email").fill(samples[0]);
  await expect(input(page, "email")).toHaveValue(samples[0]);
  await unavailable(page, "/forgot-password", "No email was sent");
  await page.getByRole("link", { name: "Back to sign in" }).click();
  await expect(password).toHaveValue("");
});
test("reset mismatch and no change", async ({ page }) => {
  await page.goto("/reset-password");
  const password = input(page, "password"),
    confirmation = input(page, "confirmation");
  for (const field of [password, confirmation])
    await expect(field).toHaveAttribute("autocomplete", "new-password");
  await password.fill(samples[1]);
  await confirmation.fill("different");
  await submit(page).click();
  await expect(confirmation).toHaveAccessibleDescription("Passwords must match.");
  await expect(password).toHaveValue(samples[1]);
  await scan(page);
  await confirmation.fill(samples[1]);
  await unavailable(page, "/reset-password", "Nothing was changed");
});
test("verification paste, invalid formats and recovery navigation", async ({ page }) => {
  await page.goto("/mfa");
  const code = input(page, "code");
  await expect(code).toHaveAttribute("autocomplete", "one-time-code");
  await expect(code).toHaveAttribute("inputmode", "numeric");
  await code.fill("123x");
  await submit(page).click();
  await expect(code).toHaveAccessibleDescription("Enter exactly six digits.");
  await code.clear();
  // Reproduce clipboard event and default text insertion without changing the OS clipboard.
  const allowed = await code.evaluate((el, text) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", text);
    return el.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }),
    );
  }, samples[2]);
  expect(allowed).toBe(true);
  await page.keyboard.insertText(samples[2]);
  await expect(code).toHaveValue(samples[2]);
  await unavailable(page, "/mfa", "No session was created");
  await page.getByRole("link", { name: "Use a recovery code" }).click();
  await expect(page).toHaveURL("/recovery-code");
  await code.fill("X");
  await submit(page).click();
  await expect(page.locator('form [role="alert"]')).toContainText("eight letters");
  await code.fill(samples[3]);
  await unavailable(page, "/recovery-code", "No code was used");
  await page.getByText("Use authenticator app").click();
  await expect(page).toHaveURL("/mfa");
  await page.getByText("Back to sign in").click();
  await expect(page).toHaveURL("/login");
});

test.describe("native browser fallback", () => {
  test.use({ javaScriptEnabled: false });
  test("no usable credential submission before hydration", async ({ page }) => {
    for (const path of [
      "/login",
      "/forgot-password",
      "/reset-password",
      "/mfa",
      "/recovery-code",
    ]) {
      await page.goto(path);
      await expect(page.locator("form input").first()).toBeDisabled();
      await expect(page.locator("form input:enabled")).toHaveCount(0);
      await expect(submit(page)).toBeDisabled();
      await expect(page.locator("form input[name]")).toHaveCount(0);
      await expect(page.locator("form")).toHaveAttribute("method", "dialog");
      await expect(page.locator("form[action]")).toHaveCount(0);
    }
  });
});
