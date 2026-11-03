/** Captura demonstração (sem Postgres) — não substitui /app, só evidência auxiliar. */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const out = path.resolve("tests/visual/output/chart-09-16");
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1917, height: 1030 } });
const base = "http://127.0.0.1:3000/demonstracao/pacientes/pedro-lima";
await page.goto(base, { waitUntil: "domcontentloaded" });
await page.getByRole("tab", { name: "Orçamentos" }).click();
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(out, "demo-tela-09-orcamentos.png"), fullPage: true });
await page.getByRole("tab", { name: "Financeiro" }).click();
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(out, "demo-tela-12-financeiro.png"), fullPage: true });
await browser.close();
console.log("Capturas demo em", out);
