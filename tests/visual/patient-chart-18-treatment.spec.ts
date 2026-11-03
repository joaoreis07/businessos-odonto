import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import {
  CHART_18_FIXTURE_MARKER,
  CHART_18_PLAN_TOTAL_REAIS,
  createChart18VisualFixture,
  destroyChart18VisualFixture,
  type Chart18VisualFixture,
} from "./helpers/chart-18-visual-fixture";

const OUT = path.join(__dirname, "output", "chart-18-plano-ficha", "app");

let fixture: Chart18VisualFixture | null = null;

async function openFixturePatientChart(page: import("@playwright/test").Page) {
  if (!fixture) throw new Error("Fixture tela 18 não inicializada.");
  await page.goto(`/app/patients/${fixture.patientId}?tab=tratamentos`, {
    waitUntil: "networkidle",
  });
  await expect(page.getByRole("tab", { name: /Plano e Ficha Clínica/i })).toBeVisible({
    timeout: 60_000,
  });
}

test.describe("Prontuário — captura tela 18 Plano e Ficha Clínica (/app autenticado)", () => {
  test.beforeAll(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    fixture = await createChart18VisualFixture();
  });

  test.afterAll(async () => {
    if (fixture) {
      await destroyChart18VisualFixture(fixture);
      fixture = null;
    }
  });

  test("aba Plano e Ficha — plano aprovado e tabela vazia (fixture VIS-T18)", async ({ page }) => {
    await openFixturePatientChart(page);

    await expect(page.getByRole("button", { name: /Planos de Tratamento Aprovados/i })).toBeVisible({
      timeout: 60_000,
    });
    await expect(page.getByText("Em aberto")).toBeVisible();
    await expect(page.getByText(/16\.400,00/)).toBeVisible();
    await expect(page.getByText(new RegExp(fixture!.professionalName, "i"))).toBeVisible();

    await expect(page.getByRole("button", { name: /^Ficha Clínica$/i })).toBeVisible();
    const chart = page.locator("#bos-clinical-chart-print");
    await expect(chart.getByLabel(/Listar Procedimentos/i)).toBeVisible();
    await expect(chart.getByRole("button", { name: /^Imprimir$/i })).toBeVisible();
    await expect(chart.getByRole("button", { name: /^Novo$/i })).toBeVisible();
    await expect(chart.locator("th", { hasText: "Data" })).toBeVisible();
    await expect(chart.locator("th", { hasText: "Assinatura Paciente" })).toBeVisible();
    await expect(chart.locator("tbody tr")).toHaveCount(5);

    await page.getByRole("button", { name: /Planos de Tratamento Aprovados/i }).click();
    await page.getByRole("button", { name: /^Ficha Clínica$/i }).click();
    await page.getByRole("button", { name: /Planos de Tratamento Aprovados/i }).click();
    await page.getByRole("button", { name: /^Ficha Clínica$/i }).click();

    await expect(page.getByRole("heading", { name: new RegExp(CHART_18_FIXTURE_MARKER, "i") })).toBeVisible();

    const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
      CHART_18_PLAN_TOTAL_REAIS,
    );
    await expect(page.getByText(money)).toBeVisible();

    await page.screenshot({
      path: path.join(OUT, "app-tela-18-plano-ficha.png"),
      fullPage: true,
    });
  });
});
