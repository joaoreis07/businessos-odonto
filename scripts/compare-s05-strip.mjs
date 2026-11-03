// Compara só a faixa superior (header + cabeçalho + abas) de tela_6 com a captura 1917.
// Pixelmatch: threshold 0.1, includeAA false — o mesmo de scripts/compare-text.mjs.
// Não atualiza baseline. Uso: node scripts/compare-s05-strip.mjs
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import { compareTextDiff } from "./compare-text.mjs";

const refPath = "docs/referencia/telas/tela_6.png";
const actPath = "tests/visual/output/s05-1917.png";
const outDir = "tests/visual/output";

function nearGray(data, x, y, w) {
  const i = (y * w + x) * 4;
  const r = data[i];
  const g = data[i + 1];
  const b = data[i + 2];
  return r > 236 && r < 252 && Math.abs(r - g) < 6 && Math.abs(g - b) < 8;
}

function nearWhite(data, x, y, w) {
  const i = (y * w + x) * 4;
  return data[i] > 250 && data[i + 1] > 250 && data[i + 2] > 250;
}

function stripBottom(png) {
  const { width: w, height: h, data } = png;
  for (let y = 120; y < Math.min(h, 420); y++) {
    let gray = 0;
    let samples = 0;
    for (let x = 24; x < w - 24; x += 8) {
      samples++;
      if (nearGray(data, x, y, w)) gray++;
    }
    let whiteAbove = 0;
    const yAbove = y - 2;
    for (let x = 24; x < w - 24; x += 8) {
      if (nearWhite(data, x, yAbove, w)) whiteAbove++;
    }
    if (gray / samples > 0.72 && whiteAbove / samples > 0.55) return y;
  }
  return null;
}

function cropTo(src, w, h) {
  const out = new PNG({ width: w, height: h });
  PNG.bitblt(src, out, 0, 0, w, h, 0, 0);
  return out;
}

function countZone(diff, w, x0, y0, x1, y1) {
  let n = 0;
  const xa = Math.max(0, x0);
  const ya = Math.max(0, y0);
  const xb = Math.min(w, x1);
  const yb = Math.min(diff.height, y1);
  for (let y = ya; y < yb; y++) {
    for (let x = xa; x < xb; x++) {
      const i = (y * w + x) * 4;
      if (diff.data[i] > 200 && diff.data[i + 1] < 80) n++;
    }
  }
  const area = Math.max(1, (xb - xa) * (yb - ya));
  return { n, area, pct: (n / area) * 100 };
}

const ref = PNG.sync.read(fs.readFileSync(refPath));
const act = PNG.sync.read(fs.readFileSync(actPath));
const refBottom = stripBottom(ref);
const actBottom = stripBottom(act);
const w = Math.min(ref.width, act.width);
const h = Math.min(refBottom ?? ref.height, actBottom ?? act.height, ref.height, act.height);

const a = cropTo(ref, w, h);
const b = cropTo(act, w, h);
const diff = new PNG({ width: w, height: h });
const bad = pixelmatch(a.data, b.data, diff.data, w, h, { threshold: 0.1, includeAA: false });

fs.writeFileSync(path.join(outDir, "s05-strip-ref.png"), PNG.sync.write(a));
fs.writeFileSync(path.join(outDir, "s05-strip-atual.png"), PNG.sync.write(b));
fs.writeFileSync(path.join(outDir, "s05-strip-diff.png"), PNG.sync.write(diff));

const sheet = new PNG({ width: w * 3 + 16, height: h });
sheet.data.fill(255);
PNG.bitblt(a, sheet, 0, 0, w, h, 0, 0);
PNG.bitblt(b, sheet, 0, 0, w, h, w + 8, 0);
PNG.bitblt(diff, sheet, 0, 0, w, h, w * 2 + 16, 0);
fs.writeFileSync(path.join(outDir, "s05-strip-lado-a-lado.png"), PNG.sync.write(sheet));

const pair = new PNG({ width: w * 2 + 8, height: h });
pair.data.fill(255);
PNG.bitblt(a, pair, 0, 0, w, h, 0, 0);
PNG.bitblt(b, pair, 0, 0, w, h, w + 8, 0);
fs.writeFileSync(path.join(outDir, "s05-strip-par.png"), PNG.sync.write(pair));

const refCrop = path.join(outDir, "s05-strip-ref.png");
const actCrop = path.join(outDir, "s05-strip-atual.png");
const split = compareTextDiff(refCrop, actCrop, 0.1);

const zones = {
  headerGlobal: countZone(diff, w, 0, 0, w, 64),
  avatar: countZone(diff, w, 20, 70, 175, 220),
  nomeTelefone: countZone(diff, w, 175, 70, 1100, 220),
  iconesAcao: countZone(diff, w, 1500, 70, w, 160),
  abas: countZone(diff, w, 0, 210, w, h),
};

const totalPct = (bad / (w * h)) * 100;
console.log(
  JSON.stringify(
    {
      refSize: [ref.width, ref.height],
      actSize: [act.width, act.height],
      refStripBottom: refBottom,
      actStripBottom: actBottom,
      compared: [w, h],
      threshold: 0.1,
      includeAA: false,
      differentPixels: bad,
      differentPct: totalPct,
      textDiff: split.textDiff,
      nonTextDiff: split.nonTextDiff,
      nonTextPctOfNonText: split.nonTextPct,
      textPctOfText: split.textPct,
      zones,
    },
    null,
    2,
  ),
);
