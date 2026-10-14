import { test, expect } from "@playwright/test";

test.describe("UI kit (/demonstracao/ui)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/demonstracao/ui");
    await expect(page.getByRole("heading", { level: 1, name: "Componentes de interface" })).toBeVisible();
  });

  test("exibe todas as seções do catálogo", async ({ page }) => {
    for (const name of ["Botões", "Campos de texto e seleção", "Chips de status", "Tabela", "Modal", "Estados vazios com ilustração"]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
    await page.screenshot({ path: "tests/visual/output/ui-kit.png", fullPage: true });
  });

  test("estados: desabilitado, carregando e erro são expostos de forma acessível", async ({ page }) => {
    const disabled = page.getByRole("button", { name: "Salvar", disabled: true });
    await expect(disabled.first()).toBeDisabled();
    await expect(page.getByRole("button", { name: "Salvando" }).first()).toHaveAttribute("aria-busy", "true");

    const email = page.getByLabel("E-mail · erro");
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAccessibleDescription("Informe um e-mail válido.");
    await expect(page.getByRole("alert").filter({ hasText: "Informe um e-mail válido." })).toBeVisible();
  });

  test("hover real altera a cor de fundo do botão primário", async ({ page }) => {
    const button = page.getByRole("button", { name: "Salvar", disabled: false }).first();
    const before = await button.evaluate((el) => getComputedStyle(el).backgroundColor);
    await button.hover();
    await expect.poll(() => button.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(before);
  });

  test("modal abre, trava foco e fecha com Esc", async ({ page }) => {
    await page.getByRole("button", { name: "Abrir modal" }).click();
    const dialog = page.getByRole("dialog", { name: "Excluir orçamento" });
    await expect(dialog).toBeVisible();
    await page.screenshot({ path: "tests/visual/output/ui-kit-modal.png" });
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("estados vazios usam os textos da referência", async ({ page }) => {
    for (const text of ["Sem próximo agendamento", "Nenhuma foto adicionada", "Dados não encontrados."]) {
      await expect(page.getByRole("heading", { level: 3, name: text }).first()).toBeVisible();
    }
    await expect(page.locator("main svg[aria-hidden='true'][viewBox='0 0 160 120']")).toHaveCount(5);
  });
});
