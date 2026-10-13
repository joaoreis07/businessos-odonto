import { test, expect, type Page } from "@playwright/test";

/**
 * Congelamento visual da Agenda (visual aprovado, ver docs/DESIGN.md).
 * Qualquer alteração de pixel na agenda falha estes testes.
 * Para atualizar as baselines APÓS aprovação explícita do dono:
 *   pnpm test:visual --update-snapshots --grep agenda-freeze
 */

const SNAPSHOT_OPTIONS = { maxDiffPixelRatio: 0.002, animations: "disabled" as const };

async function openAgenda(page: Page) {
  await page.goto("/demonstracao/agenda", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Outubro/);
  // Aguarda a hidratação do React (no `next dev` ela pode chegar bem depois do networkidle):
  // o fiber só é anexado ao nó DOM quando o componente hidrata.
  await page.waitForFunction(() => {
    const el = document.querySelector('select[aria-label="Visualização"]');
    return Boolean(el && Object.keys(el).some((key) => key.startsWith("__reactFiber")));
  });
  // Garante fontes carregadas antes da captura.
  await page.evaluate(() => document.fonts.ready);
  // Oculta a linha "agora" (muda com o relógio) para a comparação ser determinística.
  await page.addStyleTag({ content: ".bos-agenda-chrome [class*='bg-[#e5322d]'] { visibility: hidden !important; }" });
}

test.describe("agenda-freeze", () => {
  test("semana — sidebar aberta (padrão)", async ({ page }) => {
    await openAgenda(page);
    await expect(page).toHaveScreenshot("agenda-semana-sidebar-aberta.png", SNAPSHOT_OPTIONS);
  });

  test("semana — sidebar fechada", async ({ page }) => {
    await openAgenda(page);
    await page.getByRole("button", { name: "Recolher sidebar" }).click();
    await expect(page.getByRole("button", { name: "Reabrir sidebar" })).toBeVisible();
    await expect(page).toHaveScreenshot("agenda-semana-sidebar-fechada.png", SNAPSHOT_OPTIONS);
  });

  test("semana — painel de detalhes aberto", async ({ page }) => {
    await openAgenda(page);
    const card = page.getByRole("button", { name: /Catarina/i }).first();
    await card.click();
    await expect(page.getByRole("dialog", { name: /Detalhes do agendamento/ })).toBeVisible();
    await expect(page).toHaveScreenshot("agenda-semana-painel-aberto.png", SNAPSHOT_OPTIONS);
  });

  test("visão Dia", async ({ page }) => {
    await openAgenda(page);
    const viewSelect = page.getByLabel("Visualização");
    await expect(viewSelect).toHaveValue("week");
    await viewSelect.selectOption("day");
    await expect(viewSelect).toHaveValue("day");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/feira|Sábado|Domingo/i);
    await expect(page).toHaveScreenshot("agenda-dia.png", SNAPSHOT_OPTIONS);
  });

  test("cromo congelado: header navy e botão Novo azul", async ({ page }) => {
    await openAgenda(page);
    const header = page.locator("header.app-header");
    await expect(header).toHaveCSS("background-color", "rgb(11, 26, 51)");
    await expect(header).toContainText("BUSINESSOS");
    const novo = page.getByRole("button", { name: /^Novo/ }).first();
    await expect(novo).toHaveCSS("background-color", "rgb(0, 102, 255)");
  });
});
