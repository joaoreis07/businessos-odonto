import fs from "node:fs";
import path from "node:path";

/** Carrega `.env.local` e `.env` para vitest (sem sobrescrever variáveis já definidas). */
export function loadProjectEnv(): void {
  for (const file of [".env.local", ".env"]) {
    const filePath = path.join(process.cwd(), file);
    if (!fs.existsSync(filePath)) continue;
    for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  }
}

export function databaseHostFromUrl(url: string): string {
  try {
    return new URL(url.replace(/^postgresql:/, "http:")).hostname;
  } catch {
    return "";
  }
}

export function isLocalIntegrationDatabase(): boolean {
  const url = process.env.DATABASE_URL ?? "";
  if (!url) return false;
  const host = databaseHostFromUrl(url);
  return host === "localhost" || host === "127.0.0.1";
}

export async function isIntegrationDatabaseReachable(): Promise<boolean> {
  if (!isLocalIntegrationDatabase()) return false;
  const { prisma } = await import("@/shared/lib/prisma");
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

/** Falha o suite de integração local se o Postgres não responder (evita testes “vazios”). */
export async function requireLocalIntegrationDatabase(): Promise<void> {
  if (!isLocalIntegrationDatabase()) return;
  const reachable = await isIntegrationDatabaseReachable();
  if (!reachable) {
    throw new Error(
      "Pré-condição não atendida: PostgreSQL local indisponível (DATABASE_URL em localhost/127.0.0.1). " +
        "Inicie com npm run db:up (Docker Desktop em execução). Não use reset de banco.",
    );
  }
}
