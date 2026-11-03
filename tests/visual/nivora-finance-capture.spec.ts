import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join("tests", "visual", "output", "nivora-finance");

test.describe("nivora-finance-capture (/app/finance autenticado)", () => {
  test.beforeAll(() => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  });

  test("desktop 1917x1030", async ({ page }) => {
    await page.setViewportSize({ width: 1917, height: 1030 });
    await page.goto("/app/finance", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /^Financeiro$/ })).toBeVisible({ timeout: 120_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-finance-desktop-1917x1030.png"),
      fullPage: false,
    });
  });

  test("referência 1536x1024", async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 1024 });
    await page.goto("/app/finance", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /^Financeiro$/ })).toBeVisible({ timeout: 120_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT_DIR, "app-finance-reference-1536x1024.png"), fullPage: false });
  });

  test("tablet 834x1194", async ({ page }) => {
    await page.setViewportSize({ width: 834, height: 1194 });
    await page.goto("/app/finance", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-finance-tablet-834x1194.png"),
      fullPage: false,
    });
  });

  test("mobile 390x844", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/app/finance", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "app-finance-mobile-390x844.png"),
      fullPage: false,
    });
  });
});
