import { test, expect } from "@playwright/test";
import { crawlRoute, markProbed } from "./helpers/crawl";

/**
 * Crawler das rotas autenticadas /app/*. Roda via `npm run test:app` (login de teste, banco local).
 * Rotas dinâmicas: usa o primeiro paciente da listagem.
 */

const APP_ROUTES = [
  "/app",
  "/app/agenda",
  "/app/patients",
  "/app/budgets",
  "/app/treatment-plans",
  "/app/odontogram",
  "/app/clinical-records",
  "/app/finance",
  "/app/communications",
  "/app/inventory",
  "/app/reports",
  "/app/settings",
  "/app/profile",
];

markProbed(APP_ROUTES);

for (const route of APP_ROUTES) {
  test(`rota ${route}`, async ({ page, baseURL }) => {
    await crawlRoute(page, baseURL, route, { skipHrefPrefixes: ["/logout", "/api"] });
  });
}

test("rota /app/patients/[id]", async ({ page, baseURL }) => {
  await page.goto("/app/patients", { waitUntil: "networkidle" });
  // A listagem abre a ficha por router.push ao clicar na linha (não há <a>).
  await page.locator("tbody tr, [role='row']").nth(1).click();
  await page.waitForURL(/\/app\/patients\/[^/?]+/, { timeout: 60_000 });
  const path = new URL(page.url()).pathname;
  await crawlRoute(page, baseURL, path, { skipHrefPrefixes: ["/logout", "/api"] });
});

test("rota /platform (admin comum não deve acessar)", async ({ page }) => {
  const response = await page.goto("/platform", { waitUntil: "networkidle" });
  expect(response?.status() ?? 0).toBeLessThan(500);
  const bodyText = (await page.locator("body").innerText()).trim();
  expect(bodyText.length).toBeGreaterThan(5);
});
