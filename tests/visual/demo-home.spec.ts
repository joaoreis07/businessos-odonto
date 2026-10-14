import { test, expect } from "@playwright/test";

// S01 (tela_1.png). A referência mostra "Bom dia!": fixa o relógio para o resultado ser determinístico.
test("S01 demo home screenshot baseline slot", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-10-13T09:00:00-03:00"));
  await page.goto("/demonstracao");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Olá");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Bom dia!");
  await expect(page.locator("header img")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    document.querySelectorAll("nextjs-portal").forEach((el) => el.remove());
  });
  await page.screenshot({ path: "tests/visual/output/s01-demo-home.png", fullPage: false });
});
