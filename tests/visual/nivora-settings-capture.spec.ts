import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join("tests", "visual", "output", "nivora-settings");

test.describe("nivora-settings-capture (/app/settings autenticado)", () => {
  test.beforeAll(() => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  });

  test("desktop — usuários e permissões", async ({ page }) => {
    await page.setViewportSize({ width: 1917, height: 1030 });
    await page.goto("/app/settings?tab=usuarios-permissoes", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-settings-usuarios-desktop-1917x1030.png"),
      fullPage: false,
    });
    await page.getByRole("heading", { name: "Matriz de permissões por cargo" }).scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-settings-matriz-desktop-1917x1030.png"),
      fullPage: false,
    });
  });

  test("tablet 834x1194", async ({ page }) => {
    await page.setViewportSize({ width: 834, height: 1194 });
    await page.goto("/app/settings?tab=clinica", { waitUntil: "networkidle" });
    await page.screenshot({
      path: path.join(OUT_DIR, "app-settings-clinica-tablet-834x1194.png"),
      fullPage: false,
    });
  });

  test("mobile 390x844", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/app/settings?tab=agenda", { waitUntil: "networkidle" });
    await page.screenshot({
      path: path.join(OUT_DIR, "app-settings-agenda-mobile-390x844.png"),
      fullPage: false,
    });
  });

  test("desktop — agenda", async ({ page }) => {
    await page.setViewportSize({ width: 1917, height: 1030 });
    await page.goto("/app/settings?tab=agenda", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-settings-agenda-desktop-1917x1030.png"),
      fullPage: false,
    });
  });

  test("desktop — equipe", async ({ page }) => {
    await page.setViewportSize({ width: 1917, height: 1030 });
    await page.goto("/app/settings?tab=equipe", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-settings-equipe-desktop-1917x1030.png"),
      fullPage: false,
    });
  });

  test("desktop — segurança", async ({ page }) => {
    await page.setViewportSize({ width: 1917, height: 1030 });
    await page.goto("/app/settings?tab=seguranca", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-settings-seguranca-desktop-1917x1030.png"),
      fullPage: false,
    });
  });

  test("desktop 1917x1030 — geral", async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1917, height: 1030 });
    await page.goto("/app/settings", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1, name: "Configurações" })).toBeVisible({
      timeout: 120_000,
    });
    await expect(page.getByRole("heading", { name: "Preferências gerais" })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-settings-geral-desktop-1917x1030.png"),
      fullPage: false,
    });
  });

  test("referência 1536x1024 — geral", async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 1024 });
    await page.goto("/app/settings", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1, name: "Configurações" })).toBeVisible({ timeout: 120_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT_DIR, "app-settings-geral-reference-1536x1024.png"), fullPage: false });
  });

  test("desktop — clínica", async ({ page }) => {
    await page.setViewportSize({ width: 1917, height: 1030 });
    await page.goto("/app/settings?tab=clinica", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-settings-clinica-desktop-1917x1030.png"),
      fullPage: false,
    });
  });
});
