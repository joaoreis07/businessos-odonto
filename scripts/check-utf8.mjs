// Verifica se arquivos são UTF-8 válido. Uso: node scripts/check-utf8.mjs <arquivo...>
import fs from "node:fs";

const decoder = new TextDecoder("utf-8", { fatal: true });
let bad = 0;
for (const f of process.argv.slice(2)) {
  try {
    decoder.decode(fs.readFileSync(f));
    console.log(`ok   ${f}`);
  } catch {
    bad++;
    console.log(`RUIM ${f}`);
  }
}
process.exit(bad ? 1 : 0);
