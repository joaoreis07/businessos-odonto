// Abre a ficha autenticada e confere o diálogo de exclusão sem confirmar.
// Não envia o nome correto e não apaga o paciente.
import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const context = await browser.newContext({
  storageState: "tests/visual/.auth/admin.json",
  viewport: { width: 1917, height: 1030 },
});
const page = await context.newPage();
const posts = [];
page.on("request", (request) => {
  if (request.method() === "POST") posts.push(new URL(request.url()).pathname);
});

await page.goto("http://127.0.0.1:3000/app/patients", { waitUntil: "domcontentloaded" });
await page.locator("tbody tr").nth(1).click();
await page.waitForURL((url) => /\/app\/patients\/[^/?]+/.test(url.pathname));
const name = (await page.getByRole("heading", { level: 1 }).innerText()).trim();
const back = await page.locator("header a").first().getAttribute("href");
const tabs = await page.getByRole("tab").count();
const monitorDisabled = await page.getByRole("button", { name: "Modo Tela do Paciente" }).isDisabled();
const globeTitle = await page.getByRole("button", { name: "Portal do paciente" }).getAttribute("title");
await page.getByRole("button", { name: "Excluir" }).click();
const dialog = page.getByRole("dialog");
await dialog.getByRole("heading", { name: "Excluir paciente" }).waitFor();
const confirm = dialog.getByRole("button", { name: "Excluir" });
const deleteDisabledBeforeType = await confirm.isDisabled();
await dialog.getByPlaceholder("Nome completo").fill("nome errado");
const deleteDisabledWrongName = await confirm.isDisabled();
await page.keyboard.press("Escape");
const url = page.url();
await browser.close();

console.log(
  JSON.stringify(
    {
      name,
      back,
      tabs,
      monitorDisabled,
      globeTitle,
      deleteDisabledBeforeType,
      deleteDisabledWrongName,
      stayedOnChart: /\/app\/patients\/[^/?]+/.test(new URL(url).pathname),
      posts,
    },
    null,
    2,
  ),
);
