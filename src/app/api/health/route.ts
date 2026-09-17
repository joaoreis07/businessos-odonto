import { NextResponse } from "next/server";
import { prisma } from "@/shared/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Health check público — sem secrets, sem dados de tenant.
 * Útil para load balancers e monitoramento de produção.
 */
export async function GET() {
  const checks: Record<string, "ok" | "error"> = {
    app: "ok",
    database: "ok",
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    checks.database = "error";
  }

  const healthy = Object.values(checks).every((status) => status === "ok");

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      checks,
      timestamp: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 },
  );
}
