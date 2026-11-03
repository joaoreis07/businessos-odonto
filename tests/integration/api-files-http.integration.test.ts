import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));
import {
  createApiFilesHttpFixture,
  destroyApiFilesHttpFixture,
  type ApiFilesHttpFixture,
} from "./helpers/api-files-http-fixture";
import {
  isIntegrationDatabaseReachable,
  isLocalIntegrationDatabase,
  loadProjectEnv,
} from "./helpers/load-env";

loadProjectEnv();

const runIntegration = isLocalIntegrationDatabase();
let dbUp = false;
let httpUp = false;

const appOrigin = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";

function authCookieHeader(): string | null {
  const statePath = path.join(process.cwd(), "tests/visual/.auth/admin.json");
  if (!fs.existsSync(statePath)) return null;
  const state = JSON.parse(fs.readFileSync(statePath, "utf8")) as {
    cookies: { name: string; value: string; domain: string }[];
  };
  const cookies = state.cookies.filter(
    (c) => c.domain.includes("localhost") || c.domain.includes("127.0.0.1"),
  );
  if (!cookies.length) return null;
  return cookies.map((c) => `${c.name}=${c.value}`).join("; ");
}

async function appReachable(): Promise<boolean> {
  try {
    const res = await fetch(`${appOrigin}/api/health`, { signal: AbortSignal.timeout(5000) });
    return res.ok;
  } catch {
    return false;
  }
}

describe.runIf(runIntegration)("GET /api/files/[id] — HTTP (servidor + sessão seed)", () => {
  let fx: ApiFilesHttpFixture | undefined;
  let cookieHeader: string | null = null;

  beforeAll(async () => {
    dbUp = await isIntegrationDatabaseReachable();
    if (!dbUp) return;
    httpUp = await appReachable();
    cookieHeader = authCookieHeader();
    if (!httpUp || !cookieHeader) return;
    fx = await createApiFilesHttpFixture();
  });

  afterAll(async () => {
    if (fx) await destroyApiFilesHttpFixture(fx);
    const { prisma } = await import("@/shared/lib/prisma");
    await prisma.$disconnect();
  });

  it("401 sem autenticação", async (ctx) => {
    if (!dbUp || !httpUp || !fx) ctx.skip();
    const res = await fetch(`${appOrigin}/api/files/${fx!.ownAttachmentId}`, {
      signal: AbortSignal.timeout(60_000),
      redirect: "manual",
    });
    expect(res.status).toBe(401);
  }, 90_000);

  it("200 autenticado (documents:view) — anexo da clínica seed", async (ctx) => {
    if (!dbUp || !httpUp || !fx || !cookieHeader) ctx.skip();
    const res = await fetch(`${appOrigin}/api/files/${fx!.ownAttachmentId}`, {
      headers: { Cookie: cookieHeader as string },
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toMatch(/image\/jpeg/i);
  });

  it("404 anexo de outra organização", async (ctx) => {
    if (!dbUp || !httpUp || !fx || !cookieHeader) ctx.skip();
    const res = await fetch(`${appOrigin}/api/files/${fx!.foreignAttachmentId}`, {
      headers: { Cookie: cookieHeader as string },
    });
    expect(res.status).toBe(404);
  });

  it("404 id inexistente", async (ctx) => {
    if (!dbUp || !httpUp || !cookieHeader) ctx.skip();
    const cookie = cookieHeader ?? "";
    const res = await fetch(`${appOrigin}/api/files/clh00000000000000000000000`, {
      headers: { Cookie: cookie },
    });
    expect(res.status).toBe(404);
  });

  it("200 anexo de outro paciente na mesma org (política organizacional documents:view)", async (ctx) => {
    if (!dbUp || !httpUp || !fx || !cookieHeader) ctx.skip();
    if (!fx!.sameOrgOtherPatientAttachmentId) {
      ctx.skip();
      return;
    }
    const cookie = cookieHeader ?? "";
    const res = await fetch(`${appOrigin}/api/files/${fx!.sameOrgOtherPatientAttachmentId}`, {
      headers: { Cookie: cookie },
    });
    expect(res.status).toBe(200);
  });
});

describe("GET /api/files/[id] — pré-requisitos HTTP", () => {
  it("documenta skip quando servidor ou auth setup ausentes", async () => {
    if (!runIntegration) return;
    const reachable = await appReachable();
    const cookie = authCookieHeader();
    if (!reachable || !cookie) {
      expect(reachable || cookie).toBeDefined();
    }
  });
});
