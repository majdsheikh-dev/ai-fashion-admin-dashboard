import { chromium } from "@playwright/test";
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const page = await b.newPage({
        viewport: { width: 1440, height: 960 },
        reducedMotion: "reduce",
      }),
      cdp = await page.context().newCDPSession(page);
    await cdp.send("Performance.enable");
    await page.goto("http://127.0.0.1:3107/dashboard");
    await page.waitForSelector("main .recharts-wrapper");
    const paths = await page
      .locator("#desktop-sidebar nav a")
      .evaluateAll((a: HTMLAnchorElement[]) =>
        a.map((l) => l.pathname).filter((p) => !p.includes("/ai/")),
      );
    for (let i = 0; i < 4; i++) {
      for (const path of paths.slice(1).concat(paths[0] ?? "/dashboard")) {
        const link = page.locator('#desktop-sidebar a[href="' + path + '"]');
        await link.evaluate((el) =>
          el.addEventListener("click", () => performance.mark("go"), {
            once: true,
            capture: true,
          }),
        );
        await link.click();
        const r = await page.waitForFunction((path) => {
          if (location.pathname !== path || !document.querySelector("main h1")) return;
          const sel = path.endsWith("settings")
            ? "fieldset select"
            : path.endsWith("system")
              ? "[data-slot=card]:last-child [data-slot=badge]"
              : path.endsWith("weather") || path.endsWith("analytics")
                ? ".recharts-bar"
                : path === "/dashboard"
                  ? ".recharts-wrapper"
                  : "table[aria-label] tbody tr";
          if (!document.querySelector("main " + sel)) return;
          const el = document.querySelector<HTMLElement>(
            "main button:enabled, main select:enabled",
          );
          if (!el) return;
          el.focus({ preventScroll: true });
          if (el === document.activeElement)
            return Math.round(
              performance.now() - Number(performance.getEntriesByName("go").at(-1)?.startTime),
            );
        }, path);
        console.log(path, await r.jsonValue());
        await r.dispose();
      }
      await cdp.send("HeapProfiler.collectGarbage");
      console.log(
        "gc",
        JSON.stringify(
          (await cdp.send("Performance.getMetrics")).metrics.filter((m) =>
            ["JSHeapUsedSize", "JSEventListeners", "Nodes"].includes(m.name),
          ),
        ),
      );
    }
  } finally {
    await b.close();
  }
})();
