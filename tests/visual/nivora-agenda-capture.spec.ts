import { test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join("tests", "visual", "output", "nivora-agenda");

test.describe("nivora-agenda-capture", () => {
  test.beforeAll(() => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  });

  test("desktop 1917x1030 — demonstração", async ({ page }) => {
    await page.setViewportSize({ width: 1917, height: 1030 });
    await page.goto("/demonstracao/agenda", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await page.screenshot({
      path: path.join(OUT_DIR, "agenda-desktop-1917x1030.png"),
      fullPage: false,
    });
  });

  test("tablet — demonstração", async ({ page }) => {
    await page.setViewportSize({ width: 834, height: 1112 });
    await page.goto("/demonstracao/agenda", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "agenda-tablet-834x1112.png"),
      fullPage: false,
    });
  });

  test("mobile — demonstração", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/demonstracao/agenda", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(OUT_DIR, "agenda-mobile-390x844.png"),
      fullPage: false,
    });
  });
});
