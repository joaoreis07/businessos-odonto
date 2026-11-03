// Confere as ações dos seis ícones na demonstração. Não grava no banco.
import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1917, height: 1030 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
const posts = [];
page.on("request", (request) => {
  if (request.method() === "POST") posts.push(request.url());
});
await page.goto("http://127.0.0.1:3000/demonstracao/pacientes/carlos-mendes", {
  waitUntil: "domcontentloaded",
});
await page.getByRole("heading", { level: 1, name: "CARLOS MENDES" }).waitFor();

await page.evaluate(() => {
  window.__printed = 0;
  window.print = () => {
    window.__printed += 1;
  };
});

const monitor = page.getByRole("button", { name: "Modo Tela do Paciente" });
const globe = page.getByRole("button", { name: "Portal do paciente" });
const soon = {
  monitorDisabled: await monitor.isDisabled(),
  monitorTitle: await monitor.getAttribute("title"),
  globeDisabled: await globe.isDisabled(),
  globeTitle: await globe.getAttribute("title"),
};

await monitor.hover();
const monitorTip = await page.getByRole("tooltip").textContent().catch(() => null);

await page.getByRole("button", { name: "Imprimir" }).click();
const printed = await page.evaluate(() => window.__printed);

await page.getByRole("button", { name: "Copiar link" }).click();
await page.getByText("Link copiado").waitFor();
const clipboard = await page.evaluate(() => navigator.clipboard.readText());

await page.getByRole("button", { name: "Excluir" }).click();
const dialog = page.getByRole("dialog", { name: "Excluir paciente" });
await dialog.waitFor();
const confirm = dialog.getByRole("button", { name: "Excluir" });
await dialog.getByPlaceholder("Nome completo").fill("Carlos");
const blocked = await confirm.isDisabled();
await dialog.getByPlaceholder("Nome completo").fill("CARLOS MENDES");
const allowed = await confirm.isEnabled();
await page.keyboard.press("Escape");
await dialog.waitFor({ state: "hidden" });
const stillThere = await page.getByRole("heading", { level: 1, name: "CARLOS MENDES" }).isVisible();

await page.getByRole("button", { name: "Inativar" }).click();
const confirmInactive = page.getByRole("alertdialog", { name: "Inativar paciente" });
await confirmInactive.waitFor();
await confirmInactive.getByRole("button", { name: "Inativar" }).click();
await page.getByText("Inativo").waitFor();
const reactivatedLabel = await page.getByRole("button", { name: "Reativar" }).isVisible();

console.log(
  JSON.stringify(
    {
      soon,
      monitorTip,
      printed,
      clipboard,
      deleteNeedsFullName: blocked && allowed,
      patientRemainsAfterCancel: stillThere,
      inactivatedInSession: reactivatedLabel,
      postRequests: posts,
    },
    null,
    2,
  ),
);
await browser.close();
