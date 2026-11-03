import { prisma } from "@/shared/lib/prisma";
import { archSiteNote } from "@/modules/odontogram/utils/odontogram-chart-display";
import { ALL_FDI_TEETH } from "@/modules/odontogram/utils/fdi-notation";
import { databaseHostFromUrl } from "../../integration/helpers/load-env";

export const CHART_21_FIXTURE_MARKER = "VIS-T21";

const DEMO_COMPANY_NAME = "Clinic+ Odonto Demo";
const PROCEDURE_DATE = new Date("2025-05-05T12:00:00.000Z");

export type Chart21VisualFixture = {
  tag: string;
  companyId: string;
  patientId: string;
  odontogramId: string;
};

function assertLocalDatabase(): void {
  const url = process.env.DATABASE_URL ?? "";
  const host = databaseHostFromUrl(url);
  if (!["localhost", "127.0.0.1"].includes(host)) {
    throw new Error(`Fixture tela 21 recusada: DATABASE_URL local obrigatório (${host || "ausente"}).`);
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

export async function destroyOrphanChart21VisualFixtures(): Promise<void> {
  assertLocalDatabase();
  const company = await prisma.company.findFirst({
    where: { name: DEMO_COMPANY_NAME, deletedAt: null },
  });
  if (!company) return;
  const orphans = await prisma.patient.findMany({
    where: { companyId: company.id, name: { startsWith: CHART_21_FIXTURE_MARKER }, deletedAt: null },
    select: { id: true },
  });
  for (const row of orphans) {
    await destroyChart21VisualFixture({ patientId: row.id, companyId: company.id } as Chart21VisualFixture);
  }
}

export async function createChart21VisualFixture(): Promise<Chart21VisualFixture> {
  assertLocalDatabase();
  await destroyOrphanChart21VisualFixtures();
  const tag = `${Date.now()}`;
  const { company, admin } = await resolveDemoContext();

  const patient = await prisma.patient.create({
    data: {
      companyId: company.id,
      name: `${CHART_21_FIXTURE_MARKER} Paciente Visual ${tag}`,
      status: "ACTIVE",
      createdById: admin.id,
      updatedById: admin.id,
    },
  });

  let odontogram = await prisma.odontogram.findFirst({
    where: { companyId: company.id, patientId: patient.id, deletedAt: null },
  });
  if (!odontogram) {
    odontogram = await prisma.odontogram.create({
      data: {
        companyId: company.id,
        patientId: patient.id,
        notation: "FDI",
        createdById: admin.id,
        updatedById: admin.id,
      },
    });
  }

  async function ensureTooth(toothNumber: number) {
    const existing = await prisma.odontogramTooth.findFirst({
      where: { companyId: company.id, odontogramId: odontogram!.id, toothNumber },
    });
    if (existing) return existing;
    return prisma.odontogramTooth.create({
      data: { companyId: company.id, odontogramId: odontogram!.id, toothNumber },
    });
  }

  for (const toothNumber of ALL_FDI_TEETH) {
    await ensureTooth(toothNumber);
  }

  async function ensureProcedure(
    toothNumber: number,
    code: string,
    title: string,
    notes: string,
  ) {
    const tooth = await ensureTooth(toothNumber);
    const existing = await prisma.odontogramProcedure.findFirst({
      where: {
        companyId: company.id,
        odontogramId: odontogram!.id,
        toothId: tooth.id,
        code,
        deletedAt: null,
      },
    });
    if (existing) return existing;
    return prisma.odontogramProcedure.create({
      data: {
        companyId: company.id,
        odontogramId: odontogram!.id,
        toothId: tooth.id,
        code,
        title,
        notes,
        phase: "PLANNED",
        status: "ACTIVE",
        surfaces: ["WHOLE"],
        createdAt: PROCEDURE_DATE,
        updatedAt: PROCEDURE_DATE,
        createdById: admin.id,
        updatedById: admin.id,
      },
    });
  }

  await ensureProcedure(
    11,
    "4300",
    "Prótese Total",
    archSiteNote("Arcada Superior"),
  );
  await ensureProcedure(
    41,
    "PROTOCOLO_ALL_ON_FOUR",
    "PROTOCOLO ALL ON FOUR",
    archSiteNote("Arcada Inferior"),
  );

  return {
    tag,
    companyId: company.id,
    patientId: patient.id,
    odontogramId: odontogram.id,
  };
}

export async function destroyChart21VisualFixture(
  fixture: Pick<Chart21VisualFixture, "patientId" | "companyId">,
): Promise<void> {
  assertLocalDatabase();
  const { patientId, companyId } = fixture;

  const charts = await prisma.odontogram.findMany({
    where: { companyId, patientId },
    select: { id: true },
  });
  const chartIds = charts.map((c) => c.id);

  await prisma.odontogramEvent.deleteMany({ where: { odontogramId: { in: chartIds } } });
  await prisma.odontogramProcedure.deleteMany({ where: { odontogramId: { in: chartIds } } });
  await prisma.toothCondition.deleteMany({ where: { odontogramId: { in: chartIds } } });
  await prisma.toothObservation.deleteMany({ where: { odontogramId: { in: chartIds } } });
  await prisma.odontogramTooth.deleteMany({ where: { odontogramId: { in: chartIds } } });
  await prisma.odontogram.deleteMany({ where: { id: { in: chartIds } } });
  await prisma.patient.deleteMany({ where: { id: patientId, companyId } });
}
