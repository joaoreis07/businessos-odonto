/**

 * Compara captura app da aba Plano e Ficha Clínica com tela_18.png

 */

import fs from "node:fs";

import path from "node:path";

import { PNG } from "pngjs";

import pixelmatch from "pixelmatch";



const root = path.resolve(import.meta.dirname, "..");

const refPath = path.join(root, "docs/referencia/telas/tela_18.png");

const shotPath = path.join(

  root,

  "tests/visual/output/chart-18-plano-ficha/app/app-tela-18-plano-ficha.png",

);



if (!fs.existsSync(shotPath) || !fs.existsSync(refPath)) {

  console.error("Arquivos ausentes:", shotPath, refPath);

  process.exit(1);

}



function load(p) {

  return PNG.sync.read(fs.readFileSync(p));

}



function stackHorizontal(images) {

  const height = Math.max(...images.map((i) => i.height));

  const width = images.reduce((sum, i) => sum + i.width, 0);

  const out = new PNG({ width, height });

  out.data.fill(255);

  let x = 0;

  for (const img of images) {

    PNG.bitblt(img, out, 0, 0, img.width, img.height, x, 0);

    x += img.width;

  }

  return out;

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

const outDir = path.dirname(shotPath);

const diffPath = path.join(outDir, "app-tela-18-plano-ficha-diff.png");

const sideBySidePath = path.join(outDir, "app-tela-18-plano-ficha-side-by-side.png");

fs.writeFileSync(diffPath, PNG.sync.write(diff));

fs.writeFileSync(sideBySidePath, PNG.sync.write(stackHorizontal([bCrop, aCrop, diff])));

console.log(`app-tela-18 vs tela_18: ${(ratio * 100).toFixed(2)}% pixels diferentes (crop ${w}x${h})`);

console.log(`diff: ${diffPath}`);

console.log(`lado a lado (ref | app | diff): ${sideBySidePath}`);


