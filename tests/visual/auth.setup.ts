import { test as setup, expect } from "@playwright/test";
import path from "node:path";

/**
 * Login SOMENTE PARA TESTE. Faz o login real pelo formulário com o usuário seed e salva o
 * storageState. Nenhum código do app é alterado: não existe bypass de autenticação.
 *
 * Travas (todas obrigatórias):
 *  - NODE_ENV=test e E2E_AUTH=1 (definidos por `scripts/e2e-app.mjs`, nunca por padrão);
 *  - baseURL em localhost/127.0.0.1;
 *  - credenciais vindas de E2E_USER_EMAIL/E2E_USER_PASSWORD (padrão: usuário seed local).
 */
export const STORAGE_STATE = path.join(__dirname, ".auth", "admin.json");

setup("login de teste (usuário seed)", async ({ page, baseURL }) => {
  expect(process.env.NODE_ENV, "login de teste só roda com NODE_ENV=test").toBe("test");
  expect(process.env.E2E_AUTH, "login de teste exige E2E_AUTH=1 explícito").toBe("1");
  const host = new URL(baseURL ?? "http://invalid").hostname;
  expect(["localhost", "127.0.0.1"], `login de teste proibido em ${host}`).toContain(host);

  const email = process.env.E2E_USER_EMAIL ?? "admin@odonto.demo";
  const password = process.env.E2E_USER_PASSWORD ?? "Demo@123456";

  await page.goto("/login", { waitUntil: "networkidle" });
  await page.waitForFunction(() => {
    const el = document.querySelector("#email");
    return Boolean(el && Object.keys(el).some((key) => key.startsWith("__reactFiber")));
  });
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL(/\/app/, { timeout: 90_000 });
  await page.context().storageState({ path: STORAGE_STATE });
});
