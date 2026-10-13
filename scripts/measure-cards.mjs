// Mede cards brancos, tÃ­tulo e conteÃºdo do header em um PNG de tela.
// Uso: node scripts/measure-cards.mjs <png>
import fs from "node:fs";
import { PNG } from "pngjs";

const img = PNG.sync.read(fs.readFileSync(process.argv[2]));
const { width: W, height: H, data } = img;
const px = (x, y) => {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
};
const isWhite = ([r, g, b]) => r > 253 && g > 253 && b > 253;

// Cards: corre pela linha y=600 e acha runs de branco longos.
function runs(y, test, minLen) {
  const out = [];
  let s = -1;
  for (let x = 0; x <= W; x++) {
    const ok = x < W && test(px(x, y));
    if (ok && s < 0) s = x;
    if (!ok && s >= 0) {
      if (x - s >= minLen) out.push([s, x - 1]);
      s = -1;
    }
  }
  return out;
}
const cardRuns = runs(490, isWhite, 200);
console.log("cards x (linha 600):", cardRuns.map((r) => `${r[0]}-${r[1]} (w${r[1] - r[0] + 1})`).join(" | "));
if (cardRuns[0]) {
  const cx = cardRuns[0][0] + 100;
  let top = -1;
  let bottom = -1;
  for (let y = 70; y < H; y++) {
    if (isWhite(px(cx, y))) {
      if (top < 0) top = y;
      bottom = y;
    }
  }
  console.log(`card 1 y: ${top}-${bottom} (h${bottom - top + 1}) em x=${cx}`);
}

// Caixa de tudo que for "escuro" (texto) numa faixa vertical, dentro do fundo claro.
function darkBox(x0, x1, y0, y1, thr = 110) {
  let minX = 1e9, maxX = -1, minY = 1e9, maxY = -1;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const [r, g, b] = px(x, y);
      if (r < thr && g < thr && b < thr) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  return maxX < 0 ? null : { x: [minX, maxX], y: [minY, maxY], w: maxX - minX + 1, h: maxY - minY + 1 };
}
console.log("tÃ­tulo (escuro, y 300-450):", JSON.stringify(darkBox(0, W, 300, 450)));
if (cardRuns[0]) {
  const [a, b] = cardRuns[0];
  console.log("tÃ­tulo card 1 'Agenda':", JSON.stringify(darkBox(a + 5, b - 5, 560, 650, 80)));
}
console.log("cor fundo (100,300):", px(100, 300).join(","), "| header (100,10):", px(100, 10).join(","));
