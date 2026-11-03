/**

 * Compara capturas /app (tests/visual/output/chart-09-16/app) com refs docs/referencia/telas.

 * Uso: node scripts/compare-chart-09-16.mjs

 */

import fs from "node:fs";

import path from "node:path";

import { PNG } from "pngjs";

import pixelmatch from "pixelmatch";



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



function cropWidth(a, b) {

  const w = Math.min(a.width, b.width);

  const h = Math.min(a.height, b.height);

  return { w, h };

}



if (!fs.existsSync(shotDir)) {

  console.error("Sem capturas em", shotDir, "— rode: node scripts/e2e-app.mjs patient-chart-09-16");

  process.exit(1);

}



let any = false;

for (const [shotName, refName] of pairs) {

  const shotPath = path.join(shotDir, shotName);

  const refPath = path.join(refDir, refName);

  if (!fs.existsSync(shotPath) || !fs.existsSync(refPath)) {

    console.warn("Pulando", shotName, refName, "(arquivo ausente)");

    continue;

  }

  any = true;

  const a = load(shotPath);

  const b = load(refPath);

  const { w, h } = cropWidth(a, b);

  const aCrop = new PNG({ width: w, height: h });

  const bCrop = new PNG({ width: w, height: h });

  PNG.bitblt(a, aCrop, 0, 0, w, h, 0, 0);

  PNG.bitblt(b, bCrop, 0, 0, w, h, 0, 0);

  const diff = new PNG({ width: w, height: h });

  const bad = pixelmatch(aCrop.data, bCrop.data, diff.data, w, h, { threshold: 0.1, includeAA: false });

  const ratio = bad / (w * h);

  const diffPath = path.join(shotDir, shotName.replace(".png", "-diff.png"));

  fs.writeFileSync(diffPath, PNG.sync.write(diff));

  console.log(`${shotName} vs ${refName}: ${(ratio * 100).toFixed(2)}% pixels diferentes (crop ${w}x${h})`);

}



if (!any) {

  console.error("Nenhum par comparado.");

  process.exit(1);

}


