// Mede elementos de uma imagem de referência: node scripts/measure-ref.mjs docs/referencia/telas/tela_1.png
import { readFileSync } from "node:fs";
import { PNG } from "pngjs";

const file = process.argv[2];
const png = PNG.sync.read(readFileSync(file));
const { width, height, data } = png;
const px = (x, y) => {
  const i = (width * y + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
};
const hex = ([r, g, b]) => "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
console.log(`tamanho: ${width}x${height}`);
console.log("fundo (centro-esquerda):", hex(px(40, Math.floor(height / 2))));
console.log("header:", hex(px(300, 30)), "altura estimada:", (() => {
  const base = hex(px(300, 5));
  let y = 5;
  while (y < height && hex(px(300, y)) === base) y++;
  return y;
})());

// Cards brancos: colunas/linhas com branco puro na faixa vertical média
const isWhite = ([r, g, b]) => r >= 253 && g >= 253 && b >= 253;
const midY = Math.floor(height * 0.55);
const runs = [];
let start = -1;
for (let x = 0; x < width; x++) {
  const white = isWhite(px(x, midY));
  if (white && start < 0) start = x;
  if (!white && start >= 0) {
    if (x - start > 120) runs.push([start, x - 1]);
    start = -1;
  }
}
console.log("cards (x0..x1 na linha y=" + midY + "):", runs.map(([a, b]) => `${a}..${b} (w=${b - a + 1})`).join(" | "));
if (runs[0]) {
  const cx = Math.floor((runs[0][0] + runs[0][1]) / 2);
  let top = midY;
  while (top > 0 && isWhite(px(cx, top - 1))) top--;
  let bottom = midY;
  while (bottom < height - 1 && isWhite(px(cx, bottom + 1))) bottom++;
  console.log(`card 1 vertical: y ${top}..${bottom} (h=${bottom - top + 1})`);
}

// Texto escuro: bounding box do título (pixels quase pretos entre 8% e 40% da altura... acima dos cards)
let minX = width, maxX = 0, minY = height, maxY = 0;
const yFrom = Math.floor(height * 0.3);
const yTo = Math.floor(height * 0.42);
for (let y = yFrom; y < yTo; y++)
  for (let x = 0; x < width; x++) {
    const [r, g, b] = px(x, y);
    if (r < 60 && g < 60 && b < 60) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  }
console.log(`título (escuro) x ${minX}..${maxX} (w=${maxX - minX + 1}) y ${minY}..${maxY} (h=${maxY - minY + 1})`);
