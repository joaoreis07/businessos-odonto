// Largura e tinta da primeira linha de cada descrição da S01.
// Tinta = soma de (255 - luminância) dos pixels com luminância < 170, na faixa da linha.
// Não usa pixelmatch. Uso: node scripts/measure-desc-line.mjs <png>
import fs from "node:fs";
import { PNG } from "pngjs";

const img = PNG.sync.read(fs.readFileSync(process.argv[2]));
const { width: W, data } = img;
const lum = (x, y) => {
  const i = (y * W + x) * 4;
  return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
};

const bands = [
  ["Agenda", 510, 770],
  ["Pacientes", 830, 1095],
  ["Financeiro", 1155, 1415],
];

const scanFrom = Number(process.env.Y0 ?? 560);
const scanTo = Number(process.env.Y1 ?? 760);

for (const [name, x0, x1] of bands) {
  const rows = [];
  for (let y = scanFrom; y < scanTo; y++) {
    let n = 0;
    for (let x = x0; x < x1; x++) if (lum(x, y) < 170) n++;
    rows.push(n);
  }
  if (process.env.ROWS === "1" && name === "Agenda") {
    rows.forEach((n, i) => {
      if (n > 4) console.log(`y ${scanFrom + i} ink ${n}`);
    });
  }
  const runs = [];
  let i = 0;
  while (i < rows.length) {
    if (rows[i] <= 20) {
      i++;
      continue;
    }
    const start = i;
    while (i < rows.length && rows[i] > 20) i++;
    runs.push([start, i - 1]);
  }
  // 0 = título do card; 1 = primeira linha da descrição.
  const run = runs[1];
  if (!run) {
    console.log(`${name}: primeira linha da descrição não encontrada (${runs.length} faixas)`);
    continue;
  }
  const [start, end] = run;
  const y0 = scanFrom + start;
  const y1 = scanFrom + end;
  let minX = 1e9;
  let maxX = -1;
  let ink = 0;
  let count = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x < x1; x++) {
      const l = lum(x, y);
      if (l >= 170) continue;
      ink += 255 - l;
      count++;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
  }
  console.log(
    `${name}: x ${minX}-${maxX} largura ${maxX - minX + 1} y ${y0}-${y1} tinta ${Math.round(ink)} px-escuros ${count}`,
  );
}
