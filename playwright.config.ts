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
  projects: [
    {
      name: "chromium",
      testIgnore: [/app-crawler\.spec\.ts/, /auth\.setup\.ts/],
      use: { ...devices["Desktop Chrome"], viewport: { width: 1917, height: 1030 } },
    },
    // Projetos autenticados: só via `npm run test:app` (scripts/e2e-app.mjs), que impõe as travas.
    { name: "setup", testMatch: /auth\.setup\.ts/, use: { ...devices["Desktop Chrome"] } },
    {
      name: "app",
      testMatch:
        /app-crawler\.spec\.ts|nivora-agenda-final-capture\.spec\.ts|nivora-dashboard-capture\.spec\.ts|nivora-finance-capture\.spec\.ts|nivora-finance-payable\.spec\.ts|nivora-intelligence-capture\.spec\.ts|nivora-pacientes-capture\.spec\.ts|nivora-reports-capture\.spec\.ts|nivora-settings-capture\.spec\.ts|patient-chart-09-16\.spec\.ts|patient-chart-17-photos\.spec\.ts|patient-chart-18-treatment\.spec\.ts|patient-chart-21-odontogram\.spec\.ts|patient-chart-22-23-anamnesis\.spec\.ts/,
      dependencies: ["setup"],
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1917, height: 1030 },
        storageState: "tests/visual/.auth/admin.json",
      },
    },
  ],
});
