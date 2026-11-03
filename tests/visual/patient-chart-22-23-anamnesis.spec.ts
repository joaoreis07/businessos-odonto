import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import {
  CHART_22_FIXTURE_MARKER,
  createChart22VisualFixture,
  destroyChart22VisualFixture,
  type Chart22VisualFixture,
} from "./helpers/chart-22-visual-fixture";

const OUT = path.join(__dirname, "output", "chart-22-anamnese", "app");

let fixture: Chart22VisualFixture | null = null;

async function openAnamnesisTab(page: import("@playwright/test").Page) {
  if (!fixture) throw new Error("Fixture tela 22 não inicializada.");
  await page.goto(`/app/patients/${fixture.patientId}?tab=anamnese`, {
    waitUntil: "networkidle",
  });
  await expect(page.getByRole("tab", { name: /^Anamnese$/i })).toBeVisible({ timeout: 60_000 });
}

test.describe("Prontuário — capturas Anamnese telas 22–23 (/app autenticado)", () => {
  test.beforeAll(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    fixture = await createChart22VisualFixture();
  });

  test.afterAll(async () => {
    if (fixture) {
      await destroyChart22VisualFixture(fixture);
      fixture = null;
    }
  });

  test("tela 22 — estado vazio (fixture VIS-T22)", async ({ page }) => {
    await openAnamnesisTab(page);

    await expect(page.getByRole("heading", { name: /^Anamnese$/i, level: 2 })).toBeVisible();
    await expect(page.getByText("Paciente sem anamnese preenchida")).toBeVisible();
    await expect(
      page.getByText(/Registre o histórico de saúde do paciente/i),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Nova Anamnese/i }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: new RegExp(CHART_22_FIXTURE_MARKER, "i") })).toBeVisible();

    await page.screenshot({
      path: path.join(OUT, "app-tela-22-anamnese-vazio.png"),
      fullPage: true,
    });
  });

  test("tela 23 — modal Nova Anamnese (estado inicial)", async ({ page }) => {
    await openAnamnesisTab(page);
    await page.getByRole("button", { name: /Nova Anamnese/i }).first().click();

    const dialog = page.getByRole("dialog", { name: /Nova Anamnese/i });
    await expect(dialog).toBeVisible();
    await expect(page.getByText("Selecione o tipo de anamnese")).toBeVisible();
    await expect(dialog.getByRole("radio", { name: "Nova" })).toBeChecked();
    await expect(page.getByText("Escolha o responsável pelo preenchimento da anamnese")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Criar anamnese$/i })).toBeDisabled();

    await dialog.screenshot({
      path: path.join(OUT, "app-tela-23-modal-anamnese.png"),
    });
  });
});
