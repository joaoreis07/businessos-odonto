import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(__dirname, "output", "chart-17-fotos", "app");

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
  await expect(page.getByRole("tab", { name: /Fotos/i })).toBeVisible({ timeout: 60_000 });
}

test.describe("Prontuário — captura tela 17 Fotos (/app autenticado)", () => {
  test.beforeAll(() => {
    fs.mkdirSync(OUT, { recursive: true });
  });

  test("aba Fotos — estado vazio", async ({ page }) => {
    await openSeedPatientChart(page, "fotos");
    await expect(page.getByText("Pastas", { exact: true })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByRole("heading", { name: "Nenhuma foto adicionada" })).toBeVisible();
    await page.screenshot({ path: path.join(OUT, "app-tela-17-fotos-vazio.png"), fullPage: true });
  });
});
