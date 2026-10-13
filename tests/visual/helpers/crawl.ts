import { expect, type Page } from "@playwright/test";

const IGNORED_CONSOLE = [
  /Download the React DevTools/,
  /\[Fast Refresh\]/,
  /was preloaded using link preload but not used/,
];

/** Links já verificados em toda a execução (evita recompilar a mesma rota N vezes no `next dev`). */
const probedHrefs = new Set<string>();

export type CrawlOptions = {
  /** Prefixos de href que não devem ser sondados (ex.: rotas de logout). */
  skipHrefPrefixes?: string[];
  /** Quando true, a rota pode redirecionar (ex.: sem permissão); registra o destino em vez de falhar. */
  allowRedirect?: boolean;
};

/**
 * Visita uma rota e falha em: status ≥ 400, erro de console/runtime, hydration mismatch,
 * requisição 4xx/5xx do próprio app, página em branco e links internos mortos (1 nível).
 */
export async function crawlRoute(page: Page, baseURL: string | undefined, route: string, options: CrawlOptions = {}) {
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

  if (!options.allowRedirect) {
    const finalPath = new URL(page.url()).pathname;
    expect(finalPath, `${route} redirecionou para ${finalPath}`).toBe(route.split("?")[0]);
  }

  const bodyText = (await page.locator("body").innerText()).trim();
  expect(bodyText.length, `página em branco em ${route}`).toBeGreaterThan(20);

  const hydration = [...consoleErrors, ...pageErrors].filter((text) =>
    /hydrat|did not match|Text content does not match/i.test(text),
  );
  expect(hydration, `hydration mismatch em ${route}`).toEqual([]);
  expect(pageErrors, `erros de runtime em ${route}`).toEqual([]);
  expect(consoleErrors, `erros de console em ${route}`).toEqual([]);
  expect(failedRequests, `requisições 4xx/5xx em ${route}`).toEqual([]);

  const hrefs = await page.locator("a[href^='/']").evaluateAll((anchors) =>
    [...new Set(anchors.map((a) => (a as HTMLAnchorElement).getAttribute("href") ?? ""))],
  );
  const skip = ["/api", ...(options.skipHrefPrefixes ?? [])];
  const seenDynamic = new Set<string>();
  const deadLinks: string[] = [];
  for (const href of hrefs) {
    if (skip.some((prefix) => href.startsWith(prefix)) || href.includes("#")) continue;
    const normalized = href.split("?")[0];
    if (probedHrefs.has(normalized)) continue;
    // Rotas dinâmicas repetidas (ex.: /pacientes/<id>) são verificadas uma vez por padrão.
    if (normalized.split("/").length > 3) {
      const dynamicKey = normalized.replace(/\/[^/]+$/, "/:id");
      if (seenDynamic.has(dynamicKey)) continue;
      seenDynamic.add(dynamicKey);
    }
    probedHrefs.add(normalized);
    const probe = await page.request.get(normalized, { maxRedirects: 3, timeout: 90_000 });
    if (probe.status() >= 400) deadLinks.push(`${probe.status()} ${normalized}`);
  }
  expect(deadLinks, `links mortos em ${route}`).toEqual([]);
}

export function markProbed(routes: string[]) {
  for (const route of routes) probedHrefs.add(route);
}
