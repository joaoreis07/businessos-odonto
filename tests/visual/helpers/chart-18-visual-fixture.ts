import { Prisma, type TreatmentPlanStatus } from "@prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { databaseHostFromUrl } from "../../integration/helpers/load-env";
import { planHasApprovedBudget, planTotalValue } from "@/modules/patients/utils/treatment-plan-chart.utils";
import type { TreatmentPlanDTO } from "@/modules/treatment-plans/dto/treatment-plan.dto";

/** Marcador estável para paciente/códigos da captura visual da tela 18. */
export const CHART_18_FIXTURE_MARKER = "VIS-T18";

export const CHART_18_FIXTURE_PATIENT_LABEL = `${CHART_18_FIXTURE_MARKER} Paciente Visual`;

/** Valor total alinhado à referência (tela_18). */
export const CHART_18_PLAN_TOTAL_REAIS = 16_400;

const DEMO_COMPANY_NAME = "Clinic+ Odonto Demo";
const PLAN_CREATED_AT = new Date("2025-05-05T12:00:00.000Z");

export type Chart18VisualFixture = {
  tag: string;
  companyId: string;
  patientId: string;
  planId: string;
  budgetId: string;
  professionalName: string;
};

function assertLocalDatabase(): void {
  const url = process.env.DATABASE_URL ?? "";
  const host = databaseHostFromUrl(url);
  if (!["localhost", "127.0.0.1"].includes(host)) {
    throw new Error(
      `Fixture tela 18 recusada: DATABASE_URL deve apontar para localhost (atual: ${host || "ausente"}).`,
    );
  }
}

async function resolveDemoContext() {
  const company = await prisma.company.findFirst({
    where: { name: DEMO_COMPANY_NAME, deletedAt: null },
  });
  if (!company) {
    throw new Error(`Empresa demo "${DEMO_COMPANY_NAME}" não encontrada. Execute o seed local.`);
  }
  const admin = await prisma.user.findFirst({
    where: { email: "admin@odonto.demo", deletedAt: null },
  });
  if (!admin) {
    throw new Error("Usuário admin@odonto.demo não encontrado. Execute o seed local.");
  }
  const professional = await prisma.professional.findFirst({
    where: { companyId: company.id, name: "Everson Junior", deletedAt: null },
  });
  if (!professional) {
    throw new Error("Profissional seed Everson Junior não encontrado.");
  }
  const priceTable = await prisma.priceTable.findFirst({
    where: { companyId: company.id, name: "Particular", deletedAt: null },
  });
  if (!priceTable) {
    throw new Error('Tabela "Particular" não encontrada.');
  }
  const procedure = await prisma.procedureCatalog.findFirst({
    where: { companyId: company.id, code: "RESTORACAO", deletedAt: null },
  });
  if (!procedure) {
    throw new Error("Procedimento RESTORACAO não encontrado.");
  }
  return { company, admin, professional, priceTable, procedure };
}

/** Remove resíduos de execuções anteriores (mesmo marcador, mesma clínica demo). */
export async function destroyOrphanChart18VisualFixtures(): Promise<void> {
  assertLocalDatabase();
  const company = await prisma.company.findFirst({
    where: { name: DEMO_COMPANY_NAME, deletedAt: null },
  });
  if (!company) return;

  const orphans = await prisma.patient.findMany({
    where: {
      companyId: company.id,
      name: { startsWith: CHART_18_FIXTURE_MARKER },
      deletedAt: null,
    },
    select: { id: true },
  });
  for (const row of orphans) {
    await destroyChart18VisualFixture({ patientId: row.id, companyId: company.id } as Chart18VisualFixture);
  }
}

export async function createChart18VisualFixture(): Promise<Chart18VisualFixture> {
  assertLocalDatabase();
  await destroyOrphanChart18VisualFixtures();

  const tag = `${Date.now()}`;
  const { company, admin, professional, priceTable, procedure } = await resolveDemoContext();
  const planCode = `${CHART_18_FIXTURE_MARKER}-PLN-${tag}`;
  const budgetCode = `${CHART_18_FIXTURE_MARKER}-ORC-${tag}`;
  const unitPrice = new Prisma.Decimal(CHART_18_PLAN_TOTAL_REAIS);

  const patient = await prisma.patient.create({
    data: {
      companyId: company.id,
      name: `${CHART_18_FIXTURE_PATIENT_LABEL} ${tag}`,
      status: "ACTIVE",
      createdById: admin.id,
      updatedById: admin.id,
    },
  });

  const plan = await prisma.treatmentPlan.create({
    data: {
      companyId: company.id,
      patientId: patient.id,
      responsibleProfessionalId: professional.id,
      code: planCode,
      title: "Plano visual tela 18",
      status: "ACTIVE",
      createdAt: PLAN_CREATED_AT,
      updatedAt: PLAN_CREATED_AT,
      createdById: admin.id,
      updatedById: admin.id,
      items: {
        create: {
          companyId: company.id,
          procedureId: procedure.id,
          professionalId: professional.id,
          code: procedure.code,
          title: procedure.name,
          quantity: 1,
          unitPrice,
          status: "PLANNED",
          sortOrder: 0,
        },
      },
      events: {
        create: { companyId: company.id, actorId: admin.id, type: "CREATED" },
      },
    },
    include: { items: { where: { deletedAt: null } } },
  });

  const planItem = plan.items[0];
  if (!planItem) {
    throw new Error("Item do plano visual não criado.");
  }

  const budget = await prisma.treatmentBudget.create({
    data: {
      companyId: company.id,
      patientId: patient.id,
      treatmentPlanId: plan.id,
      priceTableId: priceTable.id,
      code: budgetCode,
      title: "Orçamento visual tela 18",
      status: "APPROVED",
      subtotal: unitPrice,
      discount: 0,
      total: unitPrice,
      sentAt: PLAN_CREATED_AT,
      approvedAt: PLAN_CREATED_AT,
      approvedById: admin.id,
      createdById: admin.id,
      updatedById: admin.id,
      items: {
        create: {
          companyId: company.id,
          procedureId: procedure.id,
          treatmentPlanItemId: planItem.id,
          professionalId: professional.id,
          code: procedure.code,
          description: procedure.name,
          quantity: 1,
          unitPrice,
          discount: 0,
          total: unitPrice,
          status: "APPROVED",
        },
      },
      events: {
        create: { companyId: company.id, actorId: admin.id, type: "CREATED" },
      },
    },
  });

  const evolutionCount = await prisma.clinicalEvolution.count({
    where: { companyId: company.id, patientId: patient.id, deletedAt: null },
  });
  if (evolutionCount > 0) {
    throw new Error("Fixture tela 18 exige ficha clínica sem evoluções.");
  }

  const receivableCount = await prisma.receivable.count({
    where: { companyId: company.id, budgetId: budget.id },
  });
  if (receivableCount > 0) {
    throw new Error("Fixture tela 18 não deve criar recebível.");
  }

  return {
    tag,
    companyId: company.id,
    patientId: patient.id,
    planId: plan.id,
    budgetId: budget.id,
    professionalName: professional.name,
  };
}

/** Validação usada em testes — não altera produção. */
export function chart18PlanDtoFromFixture(
  fixture: Chart18VisualFixture,
  planRow: {
    id: string;
    status: TreatmentPlanStatus;
    createdAt: Date;
    items: { unitPrice: Prisma.Decimal | null; quantity: Prisma.Decimal; status: string }[];
    budgets: { status: string }[];
    responsibleProfessional: { name: string } | null;
  },
): void {
  const dto = {
    id: planRow.id,
    status: planRow.status,
    createdAt: planRow.createdAt.toISOString(),
    items: planRow.items.map((item) => ({
      unitPrice: item.unitPrice?.toString() ?? "0",
      quantity: item.quantity.toString(),
      status: item.status,
    })),
    budgets: planRow.budgets,
  } as unknown as TreatmentPlanDTO;

  if (!planHasApprovedBudget(dto)) {
    throw new Error("Plano da fixture deveria ter orçamento aprovado.");
  }
  if (planTotalValue(dto) !== CHART_18_PLAN_TOTAL_REAIS) {
    throw new Error(`Total do plano esperado ${CHART_18_PLAN_TOTAL_REAIS}, obtido ${planTotalValue(dto)}.`);
  }
  if (fixture.professionalName !== planRow.responsibleProfessional?.name) {
    throw new Error("Profissional responsável diverge da fixture.");
  }
}

export async function destroyChart18VisualFixture(fixture: Pick<Chart18VisualFixture, "patientId" | "companyId">): Promise<void> {
  assertLocalDatabase();
  const { patientId, companyId } = fixture;

  const budgets = await prisma.treatmentBudget.findMany({
    where: { companyId, patientId },
    select: { id: true },
  });
  const budgetIds = budgets.map((b) => b.id);

  await prisma.receivableItem.deleteMany({
    where: { receivable: { budgetId: { in: budgetIds } } },
  });
  await prisma.receivable.deleteMany({ where: { companyId, budgetId: { in: budgetIds } } });
  await prisma.budgetEvent.deleteMany({ where: { budgetId: { in: budgetIds } } });
  await prisma.treatmentBudgetItem.deleteMany({ where: { budgetId: { in: budgetIds } } });
  await prisma.treatmentBudget.deleteMany({ where: { id: { in: budgetIds } } });

  const plans = await prisma.treatmentPlan.findMany({
    where: { companyId, patientId },
    select: { id: true },
  });
  const planIds = plans.map((p) => p.id);

  await prisma.treatmentPlanEvent.deleteMany({ where: { planId: { in: planIds } } });
  await prisma.treatmentPlanItem.deleteMany({ where: { planId: { in: planIds } } });
  await prisma.treatmentPlan.deleteMany({ where: { id: { in: planIds } } });

  await prisma.clinicalEvolutionEvent.deleteMany({
    where: { evolution: { patientId } },
  });
  await prisma.clinicalEvolutionTooth.deleteMany({
    where: { evolution: { patientId } },
  });
  await prisma.clinicalEvolution.deleteMany({ where: { companyId, patientId } });
  await prisma.clinicalAttachment.deleteMany({ where: { companyId, patientId } });
  await prisma.patientPhotoFolder.deleteMany({ where: { companyId, patientId } });
  await prisma.patientNote.deleteMany({ where: { companyId, patientId } });
  await prisma.auditLog.deleteMany({ where: { companyId, entityId: patientId } });

  await prisma.patient.deleteMany({ where: { id: patientId, companyId } });
}
