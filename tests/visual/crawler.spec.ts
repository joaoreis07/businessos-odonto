import { test } from "@playwright/test";
import { crawlRoute, markProbed } from "./helpers/crawl";

/**
 * Crawler de saúde das rotas públicas e de demonstração (sem sessão).
 * Rotas /app/* ficam em `app-crawler.spec.ts` (exige login de teste, ver docs/BUGS.md).
 */

const PUBLIC_ROUTES = ["/", "/login", "/register"];

const DEMO_ROUTES = [
  "/demonstracao",
  "/demonstracao/agenda",
  "/demonstracao/pacientes",
  "/demonstracao/pacientes/pedro-lima",
  "/demonstracao/relatorios",
  "/demonstracao/comunicacoes",
  "/demonstracao/configuracoes",
  "/demonstracao/odontograma",
  "/demonstracao/tratamentos",
  "/demonstracao/orcamentos",
  "/demonstracao/financeiro",
  "/demonstracao/ui",
];

markProbed([...PUBLIC_ROUTES, ...DEMO_ROUTES]);

for (const route of [...PUBLIC_ROUTES, ...DEMO_ROUTES]) {
  test(`rota ${route}`, async ({ page, baseURL }) => {
    await crawlRoute(page, baseURL, route, { allowRedirect: route === "/login" || route === "/register" });
  });
}
