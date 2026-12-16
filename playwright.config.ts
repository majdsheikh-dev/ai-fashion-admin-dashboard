import { defineConfig } from "@playwright/test";

const port = process.env.TEST_PORT ?? "3000";
if (!/^\d{1,5}$/.test(port)) throw new Error("Invalid test port");
const engine = process.env.TEST_BROWSER;

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 60000,
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    ...(engine === "firefox" || engine === "webkit"
      ? { browserName: engine }
      : { channel: "chrome" }),
    trace: "retain-on-failure",
    reducedMotion: "reduce",
    viewport: { width: 1280, height: 940 },
  },
});
