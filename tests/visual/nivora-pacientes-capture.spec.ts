import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join("tests", "visual", "output", "nivora-pacientes");

async function openPatientPanel(page: import("@playwright/test").Page) {
  const row = page.getByRole("row").nth(1);
  await row.click();
  await expect(page.getByRole("complementary", { name: "Detalhes do paciente" })).toBeVisible({
    timeout: 30_000,
  });
}

test.describe("nivora-pacientes-capture (/app/patients autenticado)", () => {
  test.beforeAll(() => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  });

  test("desktop 1917x1030 — listagem e painel", async ({ page }) => {
    await page.setViewportSize({ width: 1917, height: 1030 });
    await page.goto("/app/patients", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Pacientes", exact: true })).toBeVisible({
      timeout: 90_000,
    });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-pacientes-desktop-list-1917x1030.png"),
      fullPage: false,
    });
    await openPatientPanel(page);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-pacientes-desktop-panel-1917x1030.png"),
      fullPage: false,
    });
  });

  test("referência 1536x1024 — listagem e painel lateral", async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 1024 });
    await page.goto("/app/patients", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Pacientes", exact: true })).toBeVisible({
      timeout: 90_000,
    });
    await expect(page.getByRole("complementary", { name: "Detalhes do paciente" })).toBeVisible({
      timeout: 30_000,
    });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-pacientes-reference-1536x1024.png"),
      fullPage: false,
    });
  });

  test("tablet 834x1112", async ({ page }) => {
    await page.setViewportSize({ width: 834, height: 1112 });
    await page.goto("/app/patients", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-pacientes-tablet-834x1112.png"),
      fullPage: false,
    });
  });

  test("mobile 390x844", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/app/patients", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-pacientes-mobile-390x844.png"),
      fullPage: false,
    });
  });
});
