import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join("tests", "visual", "output", "nivora-finance");

test.describe("nivora-finance-payable (/app/finance detalhe conta a pagar)", () => {
  test.beforeAll(() => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  });

  test("detalhe e histórico — desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1917, height: 1030 });
    await page.goto("/app/finance", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /^Financeiro$/ })).toBeVisible({ timeout: 120_000 });

    const detailBtn = page.getByRole("button", { name: "Detalhes" }).first();
    if (await detailBtn.isVisible().catch(() => false)) {
      await detailBtn.click();
      await expect(page.getByRole("heading", { name: "Conta a pagar" })).toBeVisible({ timeout: 15_000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      await page.screenshot({
        path: path.join(OUT_DIR, "app-finance-payable-detail-desktop-1917x1030.png"),
        fullPage: false,
      });
    }
  });
});
