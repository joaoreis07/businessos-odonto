// Executa o Playwright autenticado (projeto "app") com as travas de segurança do login de teste.
// Uso: node scripts/e2e-app.mjs [args do playwright]
import { spawn } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

function databaseUrl() {
  for (const file of [".env.local", ".env"]) {
    if (!existsSync(file)) continue;
    const match = readFileSync(file, "utf8").match(/^DATABASE_URL=(.+)$/m);
    if (match) return match[1].trim().replace(/^["']|["']$/g, "");
  }
  return process.env.DATABASE_URL ?? "";
}

const url = databaseUrl();
const host = url ? new URL(url).hostname : "";
if (!["localhost", "127.0.0.1"].includes(host)) {
  console.error(`Recusado: DATABASE_URL aponta para "${host || "desconhecido"}". O login de teste só roda contra banco local.`);
  process.exit(1);
}

const child = spawn(
  process.execPath,
  ["node_modules/@playwright/test/cli.js", "test", "--project=app", ...process.argv.slice(2)],
  { stdio: "inherit", env: { ...process.env, NODE_ENV: "test", E2E_AUTH: "1" } },
);
child.on("exit", (code) => process.exit(code ?? 1));
