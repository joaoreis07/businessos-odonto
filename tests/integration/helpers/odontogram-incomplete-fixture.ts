import { prisma } from "@/shared/lib/prisma";
import { databaseHostFromUrl } from "./load-env";

export const INCOMPLETE_ODONTOGRAM_MARKER = "ODONT-ENSURE-TEETH";

const DEMO_COMPANY_NAME = "Clinic+ Odonto Demo";

export type IncompleteOdontogramFixture = {
  tag: string;
  companyId: string;
  patientId: string;
  odontogramId: string;
  tooth11Id: string;
  tooth41Id: string;
  conditionId: string;
  procedureId: string;
};

function assertLocalDatabase(): void {
  const url = process.env.DATABASE_URL ?? "";
  const host = databaseHostFromUrl(url);
  if (!["localhost", "127.0.0.1"].includes(host)) {
    throw new Error(
      `Fixture odontograma incompleto recusada: DATABASE_URL local obrigatório (${host || "ausente"}).`,
    );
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

export async function destroyOrphanIncompleteOdontogramFixtures(): Promise<void> {
  assertLocalDatabase();
  const company = await prisma.company.findFirst({
    where: { name: DEMO_COMPANY_NAME, deletedAt: null },
  });
  if (!company) return;
  const orphans = await prisma.patient.findMany({
    where: {
      companyId: company.id,
      name: { startsWith: INCOMPLETE_ODONTOGRAM_MARKER },
      deletedAt: null,
    },
    select: { id: true },
  });
  for (const row of orphans) {
    await destroyIncompleteOdontogramFixture({
      patientId: row.id,
      companyId: company.id,
    } as IncompleteOdontogramFixture);
  }
}

export async function createIncompleteOdontogramFixture(): Promise<IncompleteOdontogramFixture> {
  assertLocalDatabase();
  await destroyOrphanIncompleteOdontogramFixtures();
  const tag = `${Date.now()}`;
  const { company, admin } = await resolveDemoContext();

  const patient = await prisma.patient.create({
    data: {
      companyId: company.id,
      name: `${INCOMPLETE_ODONTOGRAM_MARKER} Paciente ${tag}`,
      status: "ACTIVE",
      createdById: admin.id,
      updatedById: admin.id,
    },
  });

  const odontogram = await prisma.odontogram.create({
    data: {
      companyId: company.id,
      patientId: patient.id,
      notation: "FDI",
      createdById: admin.id,
      updatedById: admin.id,
    },
  });

  const tooth11 = await prisma.odontogramTooth.create({
    data: { companyId: company.id, odontogramId: odontogram.id, toothNumber: 11 },
  });
  const tooth41 = await prisma.odontogramTooth.create({
    data: { companyId: company.id, odontogramId: odontogram.id, toothNumber: 41 },
  });

  const condition = await prisma.toothCondition.create({
    data: {
      companyId: company.id,
      odontogramId: odontogram.id,
      toothId: tooth11.id,
      code: "CARIES",
      title: "Cárie",
      phase: "CURRENT",
      status: "ACTIVE",
      notes: "Marcação de regressão ensureAllTeeth",
      createdById: admin.id,
      updatedById: admin.id,
      surfaces: {
        create: [{ surface: "MESIAL" }, { surface: "OCCLUSAL" }],
      },
    },
  });

  const procedure = await prisma.odontogramProcedure.create({
    data: {
      companyId: company.id,
      odontogramId: odontogram.id,
      toothId: tooth41.id,
      code: "REG-ENSURE",
      title: "Procedimento preservado",
      phase: "PLANNED",
      status: "ACTIVE",
      surfaces: ["VESTIBULAR", "WHOLE"],
      notes: "Notas clínicas 41",
      createdById: admin.id,
      updatedById: admin.id,
    },
  });

  return {
    tag,
    companyId: company.id,
    patientId: patient.id,
    odontogramId: odontogram.id,
    tooth11Id: tooth11.id,
    tooth41Id: tooth41.id,
    conditionId: condition.id,
    procedureId: procedure.id,
  };
}

export async function destroyIncompleteOdontogramFixture(
  fixture: Pick<IncompleteOdontogramFixture, "patientId" | "companyId">,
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
