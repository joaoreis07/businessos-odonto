/**
 * Gera PNG lado a lado: referência | captura | diff (quando existir).
 * Uso: node scripts/compare-chart-side-by-side.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";

const root = path.resolve(import.meta.dirname, "..");
const refDir = path.join(root, "docs/referencia/telas");
const shotDir = path.join(root, "tests/visual/output/chart-09-16/app");

const pairs = [
  ["app-tela-09-orcamentos.png", "tela_9.png"],
  ["app-tela-10-editor-preparado.png", "tela_10.png"],
  ["app-tela-11-editor-incluido.png", "tela_11.png"],
  ["app-tela-12-financeiro.png", "tela_12.png"],
  ["app-tela-13-menu.png", "tela_13.png"],
  ["app-tela-14-parcelas.png", "tela_14.png"],
  ["app-tela-15-recebimento.png", "tela_15.png"],
  ["app-tela-16-editar-parcela.png", "tela_16.png"],
];

function load(p) {
  return PNG.sync.read(fs.readFileSync(p));
}

function stackHorizontal(images) {
  const h = Math.max(...images.map((i) => i.height));
  const w = images.reduce((sum, i) => sum + i.width, 0);
  const out = new PNG({ width: w, height: h });
  out.data.fill(255);
  let x = 0;
  for (const img of images) {
    PNG.bitblt(img, out, 0, 0, img.width, img.height, x, 0);
    x += img.width;
  }
  return out;
}

if (!fs.existsSync(shotDir)) {
  console.error("Sem pasta", shotDir);
  process.exit(1);
}

for (const [shotName, refName] of pairs) {
  const shotPath = path.join(shotDir, shotName);
  const refPath = path.join(refDir, refName);
  const diffPath = path.join(shotDir, shotName.replace(".png", "-diff.png"));
  if (!fs.existsSync(shotPath) || !fs.existsSync(refPath)) continue;
  const ref = load(refPath);
  const shot = load(shotPath);
  const w = Math.min(ref.width, shot.width);
  const h = Math.min(ref.height, shot.height);
  const refCrop = new PNG({ width: w, height: h });
  const shotCrop = new PNG({ width: w, height: h });
  PNG.bitblt(ref, refCrop, 0, 0, w, h, 0, 0);
  PNG.bitblt(shot, shotCrop, 0, 0, w, h, 0, 0);
  const parts = [refCrop, shotCrop];
  if (fs.existsSync(diffPath)) parts.push(load(diffPath));
  const combined = stackHorizontal(parts);
  const outPath = path.join(shotDir, shotName.replace(".png", "-side-by-side.png"));
  fs.writeFileSync(outPath, PNG.sync.write(combined));
  console.log("Gerado", path.relative(root, outPath));
}
