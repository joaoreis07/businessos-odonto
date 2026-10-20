import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const OUT = path.join("tests", "visual", "output");
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();

async function measure(width, height, name) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto("http://127.0.0.1:3000/demonstracao/pacientes/carlos-mendes", {
    waitUntil: "domcontentloaded",
  });
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    document.querySelectorAll("nextjs-portal").forEach((el) => el.remove());
  });

  const boxes = await page.evaluate(() => {
    const search = document.querySelector('header button:has(svg) span')?.closest("button");
    const searches = [...document.querySelectorAll("header button")].filter((el) =>
      (el.textContent ?? "").includes("Encontre pacientes"),
    );
    const visibleSearch = searches.find((el) => {
      const style = getComputedStyle(el);
      return style.display !== "none" && style.visibility !== "hidden" && el.getBoundingClientRect().width > 0;
    });
    const video = document.querySelector('header button[aria-label="Vídeo"]');
    const headset = document.querySelector('header button[aria-label="Suporte"]');
    const back = document.querySelector('header a[href="/demonstracao/agenda"]');
    const banner = [...document.querySelectorAll("p")].find((el) =>
      (el.textContent ?? "").includes("Demonstração com dados fictícios"),
    );
    const cta = [...document.querySelectorAll("a,button,p")].find((el) =>
      (el.textContent ?? "").includes("Gostou do que viu"),
    );
    const rect = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right) };
    };
    const overlap = (a, b) => {
      if (!a || !b) return null;
      const x = Math.max(0, Math.min(a.right, b.x + b.w) - Math.max(a.x, b.x));
      const y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      return x > 0 && y > 0 ? { x, y } : { x: 0, y: 0 };
    };
    const searchBox = rect(visibleSearch ?? search);
    const videoBox = rect(video);
    const headsetBox = rect(headset);
    return {
      search: searchBox,
      video: videoBox,
      headset: headsetBox,
      back: rect(back),
      overlapVideo: overlap(searchBox, videoBox),
      overlapHeadset: overlap(searchBox, headsetBox),
      banner: Boolean(banner),
      cta: Boolean(cta),
      visaoGeral: Boolean(
        [...document.querySelectorAll("button,[role='tab']")].find((el) => el.textContent?.trim() === "Visão Geral"),
      ),
    };
  });

  const file = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: file, animations: "disabled" });
  await page.close();
  return { name, width, height, file, ...boxes };
}

const wide = await measure(1917, 1030, "s05-1917");
const narrow = await measure(1366, 768, "s05-1366");
console.log(JSON.stringify({ wide, narrow }, null, 2));
await browser.close();
