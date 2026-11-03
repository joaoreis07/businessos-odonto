import { chromium } from "@playwright/test";

const cases = [
  { label: "1366x768 100%", width: 1366, height: 768, deviceScaleFactor: 1 },
  { label: "1366x768 125%", width: 1366, height: 768, deviceScaleFactor: 1.25 },
  { label: "1920x1080 100%", width: 1920, height: 1080, deviceScaleFactor: 1 },
  { label: "1920x1080 125%", width: 1920, height: 1080, deviceScaleFactor: 1.25 },
  { label: "CSS 1093x614 (1366 a 125%)", width: 1093, height: 614, deviceScaleFactor: 1.25 },
  { label: "CSS 1536x864 (1920 a 125%)", width: 1536, height: 864, deviceScaleFactor: 1.25 },
];

const routes = [
  ["demo", "http://127.0.0.1:3000/demonstracao/agenda", false],
  ["app", "http://127.0.0.1:3000/app/agenda", true],
];

const browser = await chromium.launch();
for (const [name, url, auth] of routes) {
  for (const item of cases) {
    const context = await browser.newContext({
      viewport: { width: item.width, height: item.height },
      deviceScaleFactor: item.deviceScaleFactor,
      storageState: auth ? "tests/visual/.auth/admin.json" : undefined,
    });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded" });
    const novoButton = page.getByRole("button", { name: /^Novo/ }).first();
    try {
      await novoButton.waitFor({ timeout: 40000 });
    } catch (error) {
      console.log(JSON.stringify({ route: name, label: item.label, href: page.url(), erro: String(error).split("\n")[0] }));
      await context.close();
      continue;
    }
    const data = await page.evaluate(() => {
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y), right: Math.round(r.right), bottom: Math.round(r.bottom) };
      };
      const header = document.querySelector("header.app-header");
      const novo = [...document.querySelectorAll("button")].find((el) => /^Novo/.test(el.textContent ?? ""));
      const dom = [...document.querySelectorAll("span")].find((el) => el.textContent?.trim() === "dom");
      const aside = document.querySelector("aside");
      const gear = document.querySelector("[aria-label='Configurações da agenda']");
      const line = [...document.querySelectorAll("span, div")].find((el) => el.textContent?.trim() === "18:00");
      let scroller = line?.parentElement ?? null;
      while (scroller && scroller !== document.body) {
        const style = getComputedStyle(scroller);
        if (/(auto|scroll)/.test(style.overflowY)) break;
        scroller = scroller.parentElement;
      }
      if (scroller) scroller.scrollTop = scroller.scrollHeight;
      const lineBox = box(line);
      const scrollerBox = box(scroller);
      const reachable = Boolean(
        lineBox && scrollerBox && lineBox.bottom <= scrollerBox.bottom + 1 && lineBox.top >= scrollerBox.top - 1,
      );
      return {
        vw: innerWidth,
        vh: innerHeight,
        header: box(header),
        novo: box(novo),
        dom,
        domBox: box(dom),
        asideBox: box(aside?.querySelector("h2, button, span")),
        gear: box(gear),
        root: box(document.querySelector("main")?.firstElementChild),
        line18: reachable,
        lineBox,
        scrollerBox,
      };
    });
    const gap = data.novo && data.header ? data.novo.y - data.header.bottom : null;
    console.log(JSON.stringify({
      route: name,
      label: item.label,
      novoAbaixoDoHeader: gap,
        sidebarX: data.domBox?.x ?? null,
        asideX: data.asideBox?.x ?? null,
      gearRight: data.gear?.right ?? null,
      vw: data.vw,
      gearDentro: data.gear ? data.gear.right <= data.vw : null,
      linha18alcancavel: data.line18,
      root: data.root,
    }));
    if (item.label === "1366x768 100%" || item.label === "1920x1080 100%") {
      await page.screenshot({ path: `tests/visual/output/agenda-depois-${name}-${item.width}x${item.height}.png` });
    }
    await context.close();
  }
}
await browser.close();
