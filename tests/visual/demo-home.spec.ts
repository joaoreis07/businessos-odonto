import { test, expect } from "@playwright/test";

test("S01 demo home screenshot baseline slot", async ({ page }) => {
  await page.goto("/demonstracao");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Olá");
  await page.screenshot({ path: "tests/visual/output/s01-demo-home.png", fullPage: true });
});
