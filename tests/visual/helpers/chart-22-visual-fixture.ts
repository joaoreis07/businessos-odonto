import { prisma } from "@/shared/lib/prisma";
import { databaseHostFromUrl } from "../../integration/helpers/load-env";

export const CHART_22_FIXTURE_MARKER = "VIS-T22";

const DEMO_COMPANY_NAME = "Clinic+ Odonto Demo";

export type Chart22VisualFixture = {
  tag: string;
  companyId: string;
  patientId: string;
};

function assertLocalDatabase(): void {
  const url = process.env.DATABASE_URL ?? "";
  const host = databaseHostFromUrl(url);
  if (!["localhost", "127.0.0.1"].includes(host)) {
    throw new Error(`Fixture tela 22 recusada: DATABASE_URL local obrigatório (${host || "ausente"}).`);
  }
}

async function resolveDemoContext() {
  const company = await prisma.company.findFirst({
    where: { name: DEMO_COMPANY_NAME, deletedAt: null },
  });
  if (!company) throw new Error(`Empresa demo "${DEMO_COMPANY_NAME}" não encontrada.`);
  const admin = await prisma.user.findFirst({
    where: { email: "admin@odonto.demo", deletedAt: null },
  });
  if (!admin) throw new Error("admin@odonto.demo não encontrado.");
  return { company, admin };
}

export async function destroyOrphanChart22VisualFixtures(): Promise<void> {
  assertLocalDatabase();
  const company = await prisma.company.findFirst({
    where: { name: DEMO_COMPANY_NAME, deletedAt: null },
  });
  if (!company) return;
  const orphans = await prisma.patient.findMany({
    where: { companyId: company.id, name: { startsWith: CHART_22_FIXTURE_MARKER }, deletedAt: null },
    select: { id: true },
  });
  for (const row of orphans) {
    await destroyChart22VisualFixture({ patientId: row.id, companyId: company.id } as Chart22VisualFixture);
  }
}

export async function createChart22VisualFixture(): Promise<Chart22VisualFixture> {
  assertLocalDatabase();
  await destroyOrphanChart22VisualFixtures();
  const tag = `${Date.now()}`;
  const { company, admin } = await resolveDemoContext();

  const patient = await prisma.patient.create({
    data: {
      companyId: company.id,
      name: `${CHART_22_FIXTURE_MARKER} Paciente Visual ${tag}`,
      status: "ACTIVE",
      createdById: admin.id,
      updatedById: admin.id,
    },
  });

  return { tag, companyId: company.id, patientId: patient.id };
}

export async function destroyChart22VisualFixture(
  fixture: Pick<Chart22VisualFixture, "patientId" | "companyId">,
): Promise<void> {
  assertLocalDatabase();
  const { patientId, companyId } = fixture;

  const charts = await prisma.patientAnamnesis.findMany({
    where: { companyId, patientId },
    select: { id: true },
  });
  const chartIds = charts.map((c) => c.id);

  await prisma.anamnesisRevision.deleteMany({ where: { anamnesisId: { in: chartIds } } });
  await prisma.patientAnamnesis.deleteMany({ where: { id: { in: chartIds } } });
  await prisma.patient.deleteMany({ where: { id: patientId, companyId } });
}
