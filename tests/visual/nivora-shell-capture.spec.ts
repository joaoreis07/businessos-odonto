import { test } from "@playwright/test";

import fs from "node:fs";

import path from "node:path";



const OUT_DIR = path.join("tests", "visual", "output", "nivora-etapa-1-2");



const ROUTES: { name: string; path: string }[] = [

  { name: "01-dashboard", path: "/demonstracao" },

  { name: "02-agenda", path: "/demonstracao/agenda" },

  { name: "03-pacientes", path: "/demonstracao/pacientes" },

  { name: "04-central-inteligencia", path: "/demonstracao/inteligencia" },

  { name: "05-financeiro", path: "/demonstracao/financeiro" },

  { name: "06-relatorios", path: "/demonstracao/relatorios" },

  { name: "07-configuracoes", path: "/demonstracao/configuracoes" },

];



test.describe("nivora-shell-capture", () => {

  test.beforeAll(() => {

    fs.mkdirSync(OUT_DIR, { recursive: true });

  });



  for (const route of ROUTES) {

    test(`captura ${route.name}`, async ({ page }) => {

      await page.goto(route.path, { waitUntil: "networkidle" });

      await page.evaluate(() => document.fonts.ready);

      await page.waitForTimeout(500);

      await page.screenshot({

        path: path.join(OUT_DIR, `${route.name}-1917x1030.png`),

        fullPage: false,

      });

    });

  }



  test("captura 02-agenda-sidebar-recolhida", async ({ page }) => {

    await page.goto("/demonstracao/agenda", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: "Recolher menu" }).click();

    await page.waitForTimeout(400);

    await page.screenshot({

      path: path.join(OUT_DIR, "08-sidebar-recolhida-agenda-1917x1030.png"),

      fullPage: false,

    });

  });



  test("captura responsivo-mobile-dashboard", async ({ page }) => {

    await page.setViewportSize({ width: 390, height: 844 });

    await page.goto("/demonstracao", { waitUntil: "networkidle" });

    await page.waitForTimeout(400);

    await page.screenshot({

      path: path.join(OUT_DIR, "09-dashboard-mobile-390x844.png"),

      fullPage: false,

    });

  });

});


