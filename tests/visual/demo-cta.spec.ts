import { test, expect } from "@playwright/test";

test("a chamada de cadastro fica só na home da demonstração", async ({ page }) => {
  await page.setViewportSize({ width: 1917, height: 1030 });

  await page.goto("/demonstracao", { waitUntil: "domcontentloaded" });
  const homeCta = page.getByText("Gostou do que viu?");
  await expect(homeCta).toBeAttached();
  const homeBox = await homeCta.boundingBox();
  expect(homeBox).not.toBeNull();
  expect(homeBox!.y).toBeGreaterThanOrEqual(1030);

  await page.goto("/demonstracao/agenda", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("Gostou do que viu?")).toHaveCount(0);
  await expect(page.getByText("Demonstração com dados fictícios")).toHaveCount(0);

  await page.goto("/demonstracao/pacientes/carlos-mendes", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1, name: "CARLOS MENDES" })).toBeVisible();
  await expect(page.getByText("Gostou do que viu?")).toHaveCount(0);
  await expect(page.getByText("Demonstração com dados fictícios")).toHaveCount(0);
});
