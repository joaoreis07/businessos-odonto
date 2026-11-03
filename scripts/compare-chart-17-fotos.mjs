/**
 * Compara captura app da aba Fotos com tela_17.png
 */
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const root = path.resolve(import.meta.dirname, "..");
const refPath = path.join(root, "docs/referencia/telas/tela_17.png");
const shotPath = path.join(root, "tests/visual/output/chart-17-fotos/app/app-tela-17-fotos-vazio.png");

if (!fs.existsSync(shotPath) || !fs.existsSync(refPath)) {
  console.error("Arquivos ausentes:", shotPath, refPath);
  process.exit(1);
}

function load(p) {
  return PNG.sync.read(fs.readFileSync(p));
}

const a = load(shotPath);
const b = load(refPath);
const w = Math.min(a.width, b.width);
const h = Math.min(a.height, b.height);
const aCrop = new PNG({ width: w, height: h });
const bCrop = new PNG({ width: w, height: h });
PNG.bitblt(a, aCrop, 0, 0, w, h, 0, 0);
PNG.bitblt(b, bCrop, 0, 0, w, h, 0, 0);
const diff = new PNG({ width: w, height: h });
const bad = pixelmatch(aCrop.data, bCrop.data, diff.data, w, h, { threshold: 0.1, includeAA: false });
const ratio = bad / (w * h);
const diffPath = path.join(path.dirname(shotPath), "app-tela-17-fotos-vazio-diff.png");
fs.writeFileSync(diffPath, PNG.sync.write(diff));
console.log(`app-tela-17 vs tela_17: ${(ratio * 100).toFixed(2)}% pixels diferentes (crop ${w}x${h})`);
