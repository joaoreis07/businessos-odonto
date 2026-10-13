// Compara a captura atual com a imagem de referência e gera: [referência | atual | diferença].
// Uso: node scripts/compare-ref.mjs <referencia.png> <atual.png> <saida.png> [limiar=0.1]
// A referência pode ter 1px a mais de altura (1917x1031): recorta ambas para a menor área comum.
import fs from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const [refPath, actPath, outPath, thr = "0.1"] = process.argv.slice(2);
if (!refPath || !actPath || !outPath) {
  console.error("Uso: node scripts/compare-ref.mjs <ref.png> <atual.png> <saida.png> [limiar]");
  process.exit(2);
}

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
const bad = pixelmatch(a.data, b.data, diff.data, w, h, { threshold: Number(thr) });

const sheet = new PNG({ width: w * 3, height: h });
PNG.bitblt(a, sheet, 0, 0, w, h, 0, 0);
PNG.bitblt(b, sheet, 0, 0, w, h, w, 0);
PNG.bitblt(diff, sheet, 0, 0, w, h, w * 2, 0);
fs.writeFileSync(outPath, PNG.sync.write(sheet));

const pct = ((bad / (w * h)) * 100).toFixed(3);
console.log(`ref ${ref.width}x${ref.height} | atual ${act.width}x${act.height} | área ${w}x${h}`);
console.log(`pixels diferentes: ${bad} (${pct}%) | folha: ${outPath}`);
