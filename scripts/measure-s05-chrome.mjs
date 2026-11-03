// Mede o chrome da ficha (subtarefa 2.0) e grava capturas. Não altera baseline.
// Uso: node scripts/measure-s05-chrome.mjs
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const OUT = path.join("tests", "visual", "output");
const URL = "http://127.0.0.1:3000/demonstracao/pacientes/carlos-mendes";

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

function rectOf(el) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return {
    x: Math.round(r.x),
    y: Math.round(r.y),
    w: Math.round(r.width),
    h: Math.round(r.height),
    right: Math.round(r.right),
    bottom: Math.round(r.bottom),
  };
}

async function measure(page, width, height, shotName) {
  await page.setViewportSize({ width, height });
  await page.goto(URL, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    document.querySelectorAll("nextjs-portal").forEach((el) => el.remove());
  });

  const data = await page.evaluate(() => {
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        x: Math.round(r.x),
        y: Math.round(r.y),
        w: Math.round(r.width),
        h: Math.round(r.height),
        right: Math.round(r.right),
        bottom: Math.round(r.bottom),
        display: s.display,
        fontSize: s.fontSize,
        fontWeight: s.fontWeight,
        color: s.color,
      };
    };
    const overlap = (a, b) => {
      if (!a || !b) return null;
      const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x));
      const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y));
      return x > 0 && y > 0 ? x * y : 0;
    };
    const searches = [...document.querySelectorAll("header button")].filter((el) =>
      (el.textContent ?? "").includes("Encontre pacientes"),
    );
    const search = searches.find((el) => {
      const r = el.getBoundingClientRect();
      return getComputedStyle(el).display !== "none" && r.width > 0 && r.height > 0;
    });
    const icons = ["Vídeo", "Suporte", "Mensagens", "Alertas"].map((label) => {
      const el = document.querySelector(`header button[aria-label="${label}"], header button[aria-label^="${label}"]`);
      return { label, ...box(el) };
    });
    const account = document.querySelector('header button[aria-label="Conta"]');
    const appHeader = document.querySelector("header.app-header, header");
    const h1 = document.querySelector("h1");
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    const tabBoxes = tabs.map((el) => ({
      label: (el.textContent ?? "").trim(),
      active: el.getAttribute("data-state") === "active",
      top: Math.round(el.getBoundingClientRect().top),
      ...box(el),
    }));
    const scroller = tabs[0]?.parentElement?.parentElement;
    const activeLabel = document.querySelector('[role="tab"][data-state="active"]');
    const activeStyle = activeLabel ? getComputedStyle(activeLabel) : null;
    const actions = ["Excluir", "Inativar", "Imprimir", "Modo Tela do Paciente", "Portal do paciente", "Copiar link"].map(
      (label) => {
        const el = document.querySelector(`button[aria-label="${label}"]`);
        return {
          label,
          disabled: el ? el.disabled : null,
          title: el?.getAttribute("title") ?? null,
          ...box(el),
        };
      },
    );
    const avatar = document.querySelector("h1")?.parentElement?.previousElementSibling;
    const searchBox = box(search);
    const covered = icons.map((icon) => ({ label: icon.label, overlapPx: overlap(searchBox, icon) }));
    const banner = [...document.querySelectorAll("p, a, button")].some((el) =>
      /Demonstração com dados fictícios|Gostou do que viu/.test(el.textContent ?? ""),
    );
    return {
      search: searchBox,
      icons,
      covered,
      account: box(account),
      appHeader: box(appHeader),
      h1: box(h1),
      avatar: box(avatar),
      tabs: tabBoxes,
      tabTops: [...new Set(tabBoxes.map((tab) => tab.top))],
      scroller: scroller
        ? {
            clientWidth: scroller.clientWidth,
            scrollWidth: scroller.scrollWidth,
            overflowX: getComputedStyle(scroller).overflowX,
          }
        : null,
      underline: activeStyle
        ? {
            width: activeStyle.borderBottomWidth,
            color: activeStyle.borderBottomColor,
            label: box(activeLabel),
          }
        : null,
      actions,
      banner,
      headerCoversName: overlap(box(appHeader), box(h1)),
    };
  });

  if (shotName) {
    await page.screenshot({ path: path.join(OUT, shotName), animations: "disabled" });
  }
  return { width, height, ...data };
}

const page = await browser.newPage();
const shots = [
  await measure(page, 1917, 1030, "s05-1917.png"),
  await measure(page, 1366, 768, "s05-1366.png"),
  await measure(page, 1920, 1030, "s05-1920.png"),
];
await writeFile(path.join(OUT, "s05-measure.json"), JSON.stringify(shots, null, 2));
console.log(JSON.stringify(shots, null, 2));
await browser.close();
