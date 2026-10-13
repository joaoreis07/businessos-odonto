import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";

export default defineConfig({
  testDir: "tests/visual",
  fullyParallel: false,
  // `next dev` compila cada rota no primeiro acesso (até ~30 s no Dropbox);
  // um worker evita compilações concorrentes e timeouts falsos.
  workers: 1,
  timeout: 120_000,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  snapshotPathTemplate: "{testDir}/__snapshots__/{testFilePath}/{arg}{ext}",
  expect: {
    timeout: 15_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: "disabled" },
  },
  use: {
    baseURL,
    viewport: { width: 1917, height: 1030 },
    deviceScaleFactor: 1,
    trace: "off",
    navigationTimeout: 90_000,
    actionTimeout: 15_000,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1917, height: 1030 } } }],
});
