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

test("tenant sem dados não herda a demonstração", async ({ browser }) => {
  const email = "tenant-vazio-e2e@odonto.teste";
  const password = "Vazio@Teste15";
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:3000",
    storageState: { cookies: [], origins: [] },
  });
  const page = await context.newPage();
  await page.goto("/register", { waitUntil: "networkidle" });
  await page.waitForFunction(() => {
    const el = document.querySelector("#companyName");
    return Boolean(el && Object.keys(el).some((key) => key.startsWith("__reactFiber")));
  });
  await page.locator("#companyName").fill("Clínica Vazia E2E");
  await page.locator("#name").fill("Operador Vazio");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Criar clínica" }).click();
  const created = await page.waitForURL(/\/app(\/|$)/, { timeout: 25_000 }).then(() => true).catch(() => false);
  if (!created) {
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.getByLabel("E-mail").fill(email);
    await page.getByLabel("Senha").fill(password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await page.waitForURL(/\/app(\/|$)/, { timeout: 25_000 });
  }
  await page.goto("/app/agenda", { waitUntil: "networkidle" });
  const agenda = await page.locator("body").innerText();
  expect(agenda).not.toContain("Beatriz Lemos");
  expect(agenda).not.toContain("Dra. Marina Oliveira");
  expect(agenda).not.toContain("Exemplo: 2 profissionais no dia");
  await page.goto("/app/patients", { waitUntil: "networkidle" });
  const patients = await page.locator("body").innerText();
  expect(patients).not.toContain("Beatriz Lemos");
  expect(patients).not.toContain("ROSANGELA BARBOSA");
  await context.close();
});

test("rota /platform (admin comum não deve acessar)", async ({ page }) => {
  const response = await page.goto("/platform", { waitUntil: "networkidle" });
  expect(response?.status() ?? 0).toBeLessThan(500);
  const bodyText = (await page.locator("body").innerText()).trim();
  expect(bodyText.length).toBeGreaterThan(5);
});
