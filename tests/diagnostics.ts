import { test, expect, type Page } from "@playwright/test";

function path(url: string) {
  return url.split(/[?#]/)[0];
}

export function monitorPage() {
  const logs = new WeakMap<Page, { errors: string[]; network: string[] }>();
  test.beforeEach(({ page }) => {
    const errors: string[] = [],
      network: string[] = [];
    logs.set(page, { errors, network });
    page.on("pageerror", (error) =>
      errors.push([path(page.url()), error.name, error.message, error.stack].join(" ")),
    );
    page.on("console", (message) => {
      if (
        message.type() === "error" ||
        /hydration|did not match|hydrated but|width.*height.*greater than 0/i.test(
          message.text(),
        )
      ) {
        const { url, lineNumber, columnNumber } = message.location();
        errors.push(
          [path(page.url()), path(url), lineNumber, columnNumber, message.text()].join(" "),
        );
      }
    });
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (
        url.protocol.startsWith("http") &&
        (url.hostname !== "127.0.0.1" || url.pathname.startsWith("/api/"))
      )
        errors.push("Unexpected request to " + url.hostname);
    });
    page.on("requestfailed", (request) =>
      network.push(
        [request.method(), path(request.url()), request.failure()?.errorText].join(" "),
      ),
    );
    page.on("response", (response) => {
      if (response.status() >= 400)
        errors.push([response.status(), path(response.url())].join(" "));
    });
  });
  test.afterEach(async ({ page }, info) => {
    const log = logs.get(page);
    if (log && (log.errors.length || info.status !== "passed"))
      await info.attach("browser-diagnostics", {
        body: JSON.stringify(log, null, 2),
        contentType: "application/json",
      });
    expect(log?.errors).toEqual([]);
  });
}
