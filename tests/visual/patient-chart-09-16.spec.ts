import { test, expect } from "@playwright/test";

import fs from "node:fs";

import path from "node:path";



const OUT = path.join(__dirname, "output", "chart-09-16", "app");



/** Paciente seed patients[0] — orçamentos e REC-SEED-OPEN no financeiro */

const SEED_PATIENT_SEARCH = "Zenildo";



async function openSeedPatientChart(page: import("@playwright/test").Page, tab: string) {

  await page.goto("/app/patients", { waitUntil: "networkidle" });

  const search = page.getByPlaceholder(/Buscar por nome/i);

  if (await search.isVisible().catch(() => false)) {

    await search.fill(SEED_PATIENT_SEARCH);

    await page.waitForTimeout(600);

  }

  const row = page.getByRole("row", { name: new RegExp(SEED_PATIENT_SEARCH, "i") }).first();
  await row.getByRole("button", { name: "Abrir prontuário" }).click();

  await page.waitForURL(/\/app\/patients\/[^/?]+/, { timeout: 60_000 });

  const base = page.url().split("?")[0];

  await page.goto(`${base}?tab=${tab}`, { waitUntil: "networkidle" });

  return base;

}

/** Lançamento seed REC-SEED-OPEN — 4 parcelas em aberto */
const FINANCE_ROW_LABEL = "Tratamento Restaurador";

async function openFinanceRowMenu(page: import("@playwright/test").Page) {
  await openSeedPatientChart(page, "financeiro");
  const row = page.locator("tbody tr").filter({ hasText: FINANCE_ROW_LABEL }).first();
  await expect(row).toBeVisible({ timeout: 30_000 });
  await row.getByRole("button", { name: "Menu do lançamento" }).click();
}

test.describe("Prontuário — capturas 09–16 (/app autenticado)", () => {

  test.beforeAll(() => {

    fs.mkdirSync(OUT, { recursive: true });

  });



  test("09 listagem orçamentos", async ({ page }) => {

    await openSeedPatientChart(page, "orcamentos");

    await expect(page.getByRole("heading", { name: "Orçamentos" })).toBeVisible({ timeout: 30_000 });

    await page.screenshot({ path: path.join(OUT, "app-tela-09-orcamentos.png"), fullPage: true });

  });



  test("10 e 11 editor de orçamento (preparado vs incluído)", async ({ page }) => {

    await openSeedPatientChart(page, "orcamentos");

    const novo = page.getByRole("button", { name: /Novo Orçamento/i });

    await expect(novo).toBeVisible({ timeout: 20_000 });

    await novo.click();

    const procedureSelect = page.locator('select:has(option:text("Inserir Procedimento"))').first();
    await expect(procedureSelect).toBeVisible({ timeout: 30_000 });
    await expect(procedureSelect.locator("option")).not.toHaveCount(1, { timeout: 30_000 });
    await procedureSelect.selectOption({ index: 1 });

    await page.waitForTimeout(400);

    await page.screenshot({ path: path.join(OUT, "app-tela-10-editor-preparado.png"), fullPage: true });



    await page.getByRole("button", { name: /Adicionar procedimento/i }).click();
    await expect(
      page.locator("aside").filter({ hasText: "Orçamento" }).locator("article").first(),
    ).toBeVisible({ timeout: 10_000 });

    await page.waitForTimeout(400);

    await page.screenshot({ path: path.join(OUT, "app-tela-11-editor-incluido.png"), fullPage: true });

  });



  test("12 tabela financeira", async ({ page }) => {

    await openSeedPatientChart(page, "financeiro");
    await expect(page.getByRole("button", { name: "Menu do lançamento" }).first()).toBeVisible({
      timeout: 30_000,
    });
    await page.screenshot({ path: path.join(OUT, "app-tela-12-financeiro.png"), fullPage: true });

  });



  test("13 menu contextual financeiro", async ({ page }) => {
    await openFinanceRowMenu(page);
    await expect(page.getByRole("menuitem", { name: "Parcelas" })).toBeVisible();
    await page.screenshot({ path: path.join(OUT, "app-tela-13-menu.png"), fullPage: true });
  });

  test("14 modal parcelas", async ({ page }) => {
    await openFinanceRowMenu(page);
    await page.getByRole("menuitem", { name: "Parcelas" }).click();
    await expect(page.getByRole("heading", { name: "Parcelas" })).toBeVisible();
    await expect(page.locator('[role="dialog"] tbody tr').first()).toBeVisible();
    await page.screenshot({ path: path.join(OUT, "app-tela-14-parcelas.png"), fullPage: true });
  });

  test("15 confirmar recebimento", async ({ page }) => {
    await openFinanceRowMenu(page);
    await page.getByRole("menuitem", { name: "Parcelas" }).click();
    await page.getByRole("button", { name: "Receber" }).first().click();
    await expect(page.getByRole("heading", { name: "Confirmar Recebimento" })).toBeVisible();
    await page.screenshot({ path: path.join(OUT, "app-tela-15-recebimento.png"), fullPage: true });
  });

  test("16 editar parcela", async ({ page }) => {
    await openFinanceRowMenu(page);
    await page.getByRole("menuitem", { name: "Parcelas" }).click();
    await page.getByRole("button", { name: "Editar parcela" }).first().click();
    await expect(page.getByRole("heading", { name: "Editar Parcela" })).toBeVisible();
    await page.screenshot({ path: path.join(OUT, "app-tela-16-editar-parcela.png"), fullPage: true });
  });

});

