import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import {
  CHART_21_FIXTURE_MARKER,
  createChart21VisualFixture,
  destroyChart21VisualFixture,
  type Chart21VisualFixture,
} from "./helpers/chart-21-visual-fixture";

const OUT = path.join(__dirname, "output", "chart-21-odontograma", "app");

let fixture: Chart21VisualFixture | null = null;

async function openFixtureOdontogram(page: import("@playwright/test").Page) {
  if (!fixture) throw new Error("Fixture tela 21 não inicializada.");
  await page.goto(`/app/patients/${fixture.patientId}?tab=odontograma`, {
    waitUntil: "networkidle",
  });
  await expect(page.getByRole("tab", { name: /^Odontograma$/i })).toBeVisible({ timeout: 60_000 });
}

test.describe("Prontuário — captura tela 21 Odontograma (/app autenticado)", () => {
  test.beforeAll(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    fixture = await createChart21VisualFixture();
  });

  test.afterAll(async () => {
    if (fixture) {
      await destroyChart21VisualFixture(fixture);
      fixture = null;
    }
  });

  test("aba Odontograma — chart + procedimentos (fixture VIS-T21)", async ({ page }) => {
    await openFixtureOdontogram(page);

    await expect(page.locator("#bos-odontogram-print").getByRole("heading", { name: /^Odontograma$/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /^Procedimentos$/i })).toBeVisible();
    await expect(page.getByText("Arcada Superior")).toBeVisible();
    await expect(page.getByText("Arcada Inferior")).toBeVisible();
    await expect(page.getByText(/4300 - Prótese Total/i)).toBeVisible();
    await expect(page.getByText(/PROTOCOLO ALL ON FOUR/i)).toBeVisible();
    await expect(page.getByText("A realizar")).toBeVisible();
    const procedures = page.locator("section[aria-labelledby='odontogram-procedures-title']");
    await expect(procedures.getByRole("button", { name: /^Imprimir$/i })).toBeVisible();
    await expect(procedures.getByRole("button", { name: /Adicionar procedimento/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: new RegExp(CHART_21_FIXTURE_MARKER, "i") })).toBeVisible();

    await page.screenshot({
      path: path.join(OUT, "app-tela-21-odontograma.png"),
      fullPage: true,
    });
  });
});
