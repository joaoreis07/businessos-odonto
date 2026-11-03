import { chromium } from "@playwright/test";

const cases = [
  { label: "1366x768 escala 100%", width: 1366, height: 768, deviceScaleFactor: 1 },
  { label: "1366x768 escala 125% (mesma viewport CSS)", width: 1366, height: 768, deviceScaleFactor: 1.25 },
  { label: "1920x1080 escala 100%", width: 1920, height: 1080, deviceScaleFactor: 1 },
  { label: "1920x1080 escala 125% (mesma viewport CSS)", width: 1920, height: 1080, deviceScaleFactor: 1.25 },
  { label: "tela 1366 com escala 125% (viewport CSS 1093x614)", width: 1093, height: 614, deviceScaleFactor: 1.25 },
  { label: "tela 1920 com escala 125% (viewport CSS 1536x864)", width: 1536, height: 864, deviceScaleFactor: 1.25 },
];

const browser = await chromium.launch();
for (const item of cases) {
  const context = await browser.newContext({
    viewport: { width: item.width, height: item.height },
    deviceScaleFactor: item.deviceScaleFactor,
    storageState: "tests/visual/.auth/admin.json",
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3000/app/agenda", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /^Novo/ }).first().waitFor({ timeout: 20000 });
  const data = await page.evaluate(() => {
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) };
    };
    const header = document.querySelector("header");
    const novo = [...document.querySelectorAll("button")].find((el) => /^Novo/.test(el.textContent ?? ""));
    const prof = [...document.querySelectorAll("p, h2, h3, span, legend")].find((el) => el.textContent?.trim() === "Profissionais");
    const sabado = [...document.querySelectorAll("th, span, p, div")].find((el) => /S[aá]bado/.test(el.textContent ?? "") && el.getBoundingClientRect().width < 200);
    const line16 = [...document.querySelectorAll("span, div, p")].find((el) => el.textContent?.trim() === "16:00");
    const main = document.querySelector("main");
    return {
      href: location.href,
      mainClass: main?.className ?? "",
      vw: window.innerWidth,
      vh: window.innerHeight,
      dpr: window.devicePixelRatio,
      header: box(header),
      novo: box(novo),
      profissionais: box(prof),
      sabado: box(sabado),
      line16: box(line16),
    };
  });
  const headerBottom = data.header?.bottom ?? 0;
  const covered = data.novo ? data.novo.y < headerBottom - 1 : null;
  const leftClip = data.profissionais ? data.profissionais.x < 0 : null;
  const rightClip = data.sabado ? data.sabado.right > data.vw + 1 : null;
  const lineClip = data.line16 ? data.line16.bottom > data.vh + 1 || data.line16.y < 0 : null;
  console.log(JSON.stringify({ label: item.label, coveredByHeader: covered, leftClip, rightClip, line16Outside: lineClip, ...data }));
  await context.close();
}
await browser.close();
