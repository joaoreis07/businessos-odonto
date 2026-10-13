import { test, expect } from "@playwright/test";

/**
 * Crawler de saúde: percorre todas as rotas públicas/demo e falha em
 * status 4xx/5xx, erros de console, hydration mismatch, página em branco
 * e links internos quebrados.
 *
 * Rotas /app/* exigem sessão + Postgres; ficam fora deste crawler até a
 * Etapa 1 configurar login automatizado (ver docs/BUGS.md BUG-001).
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
];

const IGNORED_CONSOLE = [
  /Download the React DevTools/,
  /\[Fast Refresh\]/,
  /was preloaded using link preload but not used/,
];

/** Links já verificados em toda a execução (evita recompilar a mesma rota N vezes no `next dev`). */
const probedHrefs = new Set<string>([...PUBLIC_ROUTES, ...DEMO_ROUTES]);

for (const route of [...PUBLIC_ROUTES, ...DEMO_ROUTES]) {
  test(`rota ${route}`, async ({ page, baseURL }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on("console", (message) => {
      if (message.type() !== "error") return;
      const text = message.text();
      if (IGNORED_CONSOLE.some((pattern) => pattern.test(text))) return;
      consoleErrors.push(text);
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("response", (response) => {
      const url = response.url();
      if (!baseURL || !url.startsWith(baseURL)) return;
      if (response.status() >= 400) failedRequests.push(`${response.status()} ${url}`);
    });

    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response, `sem resposta para ${route}`).not.toBeNull();
    expect(response!.status(), `status HTTP de ${route}`).toBeLessThan(400);

    // Página em branco: precisa ter texto visível.
    const bodyText = (await page.locator("body").innerText()).trim();
    expect(bodyText.length, `página em branco em ${route}`).toBeGreaterThan(20);

    const hydration = [...consoleErrors, ...pageErrors].filter((text) =>
      /hydrat|did not match|Text content does not match/i.test(text),
    );
    expect(hydration, `hydration mismatch em ${route}`).toEqual([]);
    expect(pageErrors, `erros de runtime em ${route}`).toEqual([]);
    expect(consoleErrors, `erros de console em ${route}`).toEqual([]);
    expect(failedRequests, `requisições 4xx/5xx em ${route}`).toEqual([]);

    // Links internos mortos (apenas primeira camada, sem seguir).
    const hrefs = await page.locator("a[href^='/']").evaluateAll((anchors) =>
      [...new Set(anchors.map((a) => (a as HTMLAnchorElement).getAttribute("href") ?? ""))],
    );
    // Rotas dinâmicas repetidas (ex.: /pacientes/<id>) são verificadas uma vez por padrão.
    const seenDynamic = new Set<string>();
    const deadLinks: string[] = [];
    for (const href of hrefs) {
      if (href.startsWith("/app") || href.startsWith("/api") || href.includes("#")) continue;
      const normalized = href.split("?")[0];
      if (probedHrefs.has(normalized)) continue;
      const dynamicKey = normalized.replace(/\/[^/]+$/, "/:id");
      if (normalized.split("/").length > 3) {
        if (seenDynamic.has(dynamicKey)) continue;
        seenDynamic.add(dynamicKey);
      }
      probedHrefs.add(normalized);
      const probe = await page.request.get(normalized, { maxRedirects: 3, timeout: 90_000 });
      if (probe.status() >= 400) deadLinks.push(`${probe.status()} ${normalized}`);
    }
    expect(deadLinks, `links mortos em ${route}`).toEqual([]);
  });
}
