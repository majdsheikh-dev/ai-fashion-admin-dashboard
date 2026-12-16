import { test, expect } from "@playwright/test";
test("development error boundary recovers on retry", async ({ page }) => {
  await page.route(
    "**/dashboard/users",
    (route) =>
      route.continue({
        headers: { ...route.request().headers(), "x-preview-render-test": "fail" },
      }),
    { times: 1 },
  );
  await page.goto("/dashboard/users");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Module unavailable");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
  await expect(page.getByText("Module unavailable")).toHaveCount(0);
});
