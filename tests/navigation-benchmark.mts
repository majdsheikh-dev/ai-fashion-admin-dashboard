import { chromium } from "@playwright/test";
import { destinations } from "../src/config/navigation.ts";
import { origin } from "./test-origin.mts";
import assert from "node:assert/strict";

const browser = await chromium.launch({ channel: "chrome" });
const routes = destinations.filter((d) => d.group !== "AI Services");
function stats(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const at = (p: number) => Number(sorted[Math.ceil(sorted.length * p) - 1]?.toFixed(2));
  return { n: sorted.length, median: at(0.5), p95: at(0.95) };
}
const samples: {
  path: string;
  visible: number;
  ready: number;
  resources: number;
  js: number;
}[] = [];
try {
  console.log(browser.version());
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(60000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  await page.addInitScript(() => {
    performance.setResourceTimingBufferSize(5000);
    let shift = 0,
      blocking = 0,
      lcp = 0;
    for (const type of ["layout-shift", "longtask", "largest-contentful-paint"]) {
      new PerformanceObserver((entries) => {
        for (const e of entries.getEntries()) {
          if (
            type === "layout-shift" &&
            "value" in e &&
            "hadRecentInput" in e &&
            !e.hadRecentInput
          )
            shift += Number(e.value);
          if (type === "longtask") blocking += Math.max(0, e.duration - 50);
          if (type === "largest-contentful-paint") lcp = e.startTime;
        }
      }).observe({ type, buffered: true });
    }
    Object.assign(window, { readVitals: () => ({ shift, blocking, lcp }) });
  });
  const vitals = () =>
    page.evaluate(() =>
      (
        window as typeof window & {
          readVitals: () => { shift: number; blocking: number; lcp: number };
        }
      ).readVitals(),
    );
  const resources = () =>
    page.evaluate(() => {
      const entries = performance.getEntriesByType("resource");
      return {
        resources: entries.length,
        js: entries.reduce(
          (a, e) =>
            a +
            (new URL(e.name).pathname.endsWith(".js") && "transferSize" in e
              ? Number(e.transferSize)
              : 0),
          0,
        ),
      };
    });
  const memory = async () => {
    const { metrics } = await cdp.send("Performance.getMetrics");
    console.log(
      "sample",
      Object.fromEntries(
        metrics
          .filter((m) =>
            ["JSHeapUsedSize", "JSEventListeners", "Nodes", "Documents"].includes(m.name),
          )
          .map((m) => [m.name, m.value]),
      ),
      await vitals(),
    );
  };
  async function start() {
    await page.goto(origin + "/dashboard");
    await page.locator("header input:checked").first().waitFor({ state: "attached" });
    await page.locator("main .recharts-wrapper").first().waitFor();
    console.log(
      "initial",
      await page.evaluate(() => Math.round(performance.now())),
      await resources(),
      await vitals(),
    );
  }
  await start();
  const shell = await page.locator("header").elementHandle();
  for (let round = 0; round < 6; round++) {
    for (const { href, label } of [...routes.slice(1), ...routes.slice(0, 1)]) {
      const link = page.locator('#desktop-sidebar a[href="' + href + '"]');
      const before = await resources();
      await link.evaluate((el) =>
        el.addEventListener("click", () => performance.mark("route-click"), {
          once: true,
          capture: true,
        }),
      );
      await link.click();
      await page.waitForFunction(
        (title) => document.querySelector("main h1")?.textContent === title,
        label,
      );
      const elapsed = () =>
        page.evaluate(() =>
          Math.round(
            performance.now() -
              Number(performance.getEntriesByName("route-click").at(-1)?.startTime),
          ),
        );
      const visible = await elapsed();
      const selector =
        href === "/dashboard"
          ? ".recharts-wrapper"
          : href.endsWith("settings")
            ? "fieldset select"
            : href.endsWith("system")
              ? "text=INC-02"
              : href.endsWith("analytics") || href.endsWith("weather")
                ? ".recharts-bar"
                : "table[aria-label] tbody tr";
      await page.locator("main").locator(selector).first().waitFor();
      const ready = await elapsed();
      const after = await resources();
      const row = {
        path: href,
        visible,
        ready,
        resources: after.resources - before.resources,
        js: after.js - before.js,
      };
      console.log(round, JSON.stringify(row));
      assert.ok(await shell?.evaluate((el) => el === document.querySelector("header")));
      if (round) samples.push(row);
    }
    await memory();
  }
  for (const route of routes) {
    const group = samples.filter((s) => s.path === route.href);
    console.log(
      route.href,
      stats(group.map((s) => s.visible)),
      stats(group.map((s) => s.ready)),
    );
  }
  console.log("warm", stats(samples.map((s) => s.visible)), stats(samples.map((s) => s.ready)));
  const input = [];
  for (let i = 0; i < 10; i++) {
    const t = performance.now();
    await page.keyboard.press("Control+k");
    await page.getByRole("combobox", { name: "Search modules" }).waitFor();
    input.push(performance.now() - t);
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
  }
  console.log("search", stats(input));
  for (let i = 0; i < 3; i++) await start();
} finally {
  await browser.close();
}
