// Separa o pixelmatch em texto e não-texto.
// Texto = tinta escura fora do header, mais texto claro do header (busca e pílula), dilatado 1 px.
// Ícones do header (x 1320–1560) ficam fora da máscara: contam como área não textual.
// Uso: node scripts/compare-text.mjs <ref.png> <atual.png> [limiar=0.1]
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

export function compareTextDiff(refPath, actPath, thr = 0.1) {
const ref = PNG.sync.read(fs.readFileSync(refPath));
const act = PNG.sync.read(fs.readFileSync(actPath));
const w = Math.min(ref.width, act.width);
const h = Math.min(ref.height, act.height);

function crop(src) {
  const out = new PNG({ width: w, height: h });
  PNG.bitblt(src, out, 0, 0, w, h, 0, 0);
  return out;
}

const a = crop(ref);
const b = crop(act);
const diff = new PNG({ width: w, height: h });
pixelmatch(a.data, b.data, diff.data, w, h, { threshold: Number(thr), includeAA: false });

const ink = new Uint8Array(w * h);
const lum = (data, x, y) => {
  const i = (y * w + x) * 4;
  return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
};
const orange = (data, x, y) => {
  const i = (y * w + x) * 4;
  return data[i] > 160 && data[i] > data[i + 1] + 40 && data[i + 2] < 140;
};

for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const dark = !orange(a.data, x, y) && !orange(b.data, x, y) && (lum(a.data, x, y) < 150 || lum(b.data, x, y) < 150);
    const headerText =
      y < 64 &&
      (x < 1320 || x > 1560) &&
      (lum(a.data, x, y) > 150 || lum(b.data, x, y) > 150) &&
      (lum(a.data, x, y) < 235 || lum(b.data, x, y) < 235);
    if ((y >= 64 && dark) || headerText) ink[y * w + x] = 1;
  }
}

const mask = new Uint8Array(ink);
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    if (!ink[y * w + x]) continue;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < w && yy < h) mask[yy * w + xx] = 1;
      }
    }
  }
}

let textDiff = 0;
let nonTextDiff = 0;
let textArea = 0;
for (let i = 0; i < w * h; i++) {
  const changed = diff.data[i * 4] > 200 && diff.data[i * 4 + 1] < 80;
  if (mask[i]) textArea++;
  if (!changed) continue;
  if (mask[i]) textDiff++;
  else nonTextDiff++;
}

const total = w * h;
const nonTextArea = total - textArea;
  return {
    width: w,
    height: h,
    textDiff,
    nonTextDiff,
    textArea,
    nonTextArea,
    nonTextPct: (nonTextDiff / nonTextArea) * 100,
    textPct: textArea === 0 ? 0 : (textDiff / textArea) * 100,
  };
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) {
  const [refPath, actPath, thr = "0.1"] = process.argv.slice(2);
  const result = compareTextDiff(refPath, actPath, Number(thr));
  const pct = (n) => n.toFixed(3);
  console.log(`área ${result.width}x${result.height}`);
  console.log(
    `(a) não-texto: ${result.nonTextDiff} px = ${pct(result.nonTextPct)}% da área não textual`,
  );
  console.log(`(b) texto:     ${result.textDiff} px = ${pct(result.textPct)}% da área textual`);
  console.log(`RESULT nonTextPct=${result.nonTextPct} textPct=${result.textPct}`);
}
