import { prisma } from "@/shared/lib/prisma";

export type IntelligenceCategoryFixture = {
  tag: string;
  companyId: string;
  userId: string;
  professionalId: string;
  patientIds: string[];
  budgetId?: string;
  planId?: string;
  planItemId?: string;
  appointmentMissedId?: string;
  returnAlertId?: string;
  installmentId?: string;
};

export async function createIntelligenceCategoryFixture(
  tag: string,
): Promise<IntelligenceCategoryFixture> {
  const admin = await prisma.user.findFirst({
    where: { email: "admin@odonto.demo", deletedAt: null },
    select: {
      id: true,
      memberships: { where: { deletedAt: null }, take: 1, select: { companyId: true } },
    },
  });
  if (!admin?.memberships[0]) throw new Error("Seed admin ausente.");
  const companyId = admin.memberships[0].companyId;
  const userId = admin.id;

  const professional = await prisma.professional.findFirst({
    where: { companyId, deletedAt: null },
    select: { id: true },
  });
  if (!professional) throw new Error("Profissional seed ausente.");

  await prisma.companySettings.upsert({
    where: { companyId },
    create: { companyId, patientRecallDays: 90 },
    update: { patientRecallDays: 90 },
  });

  const patientIds: string[] = [];
  const mkPatient = async (suffix: string) => {
    const row = await prisma.patient.create({
      data: {
        companyId,
        name: `${tag} ${suffix}`,
        phone: "11988887777",
        isActive: true,
        status: "ACTIVE",
      },
    });
    patientIds.push(row.id);
    return row;
  };

  const pLong = await mkPatient("LongAbsence");
  const pastVisit = new Date();
  pastVisit.setDate(pastVisit.getDate() - 120);
  pastVisit.setHours(10, 0, 0, 0);
  await prisma.appointment.create({
    data: {
      companyId,
      patientId: pLong.id,
      professionalId: professional.id,
      status: "COMPLETED",
      startsAt: pastVisit,
      endsAt: new Date(pastVisit.getTime() + 30 * 60_000),
      procedure: "Consulta concluída teste",
    },
  });

  const pBudget = await mkPatient("BudgetSent");
  const budget = await prisma.treatmentBudget.create({
    data: {
      companyId,
      patientId: pBudget.id,
      code: `${tag}-BUD`,
      title: "Orçamento teste intel",
      status: "SENT",
      sentAt: new Date(Date.now() - 10 * 86_400_000),
      subtotal: 1000,
      discount: 0,
      total: 1000,
    },
  });

  const pPlan = await mkPatient("NoNextAppt");
  const plan = await prisma.treatmentPlan.create({
    data: {
      companyId,
      patientId: pPlan.id,
      code: `${tag}-PLAN`,
      title: "Plano teste intel",
      status: "ACTIVE",
      items: {
        create: {
          companyId,
          title: "Etapa pendente",
          status: "PLANNED",
        },
      },
    },
    include: { items: true },
  });

  const pCommercial = await mkPatient("Commercial");
  const commercialPlan = await prisma.treatmentPlan.create({
    data: {
      companyId,
      patientId: pCommercial.id,
      code: `${tag}-COM`,
      title: "Plano comercial",
      status: "ACTIVE",
      items: {
        create: {
          companyId,
          title: "Procedimento planejado",
          status: "PLANNED",
        },
      },
    },
    include: { items: true },
  });

  const pMissed = await mkPatient("Missed");
  const missedAt = new Date();
  missedAt.setDate(missedAt.getDate() - 5);
  missedAt.setHours(14, 0, 0, 0);
  const missed = await prisma.appointment.create({
    data: {
      companyId,
      patientId: pMissed.id,
      professionalId: professional.id,
      status: "NO_SHOW",
      startsAt: missedAt,
      endsAt: new Date(missedAt.getTime() + 30 * 60_000),
    },
  });

  const pContact = await mkPatient("Contact");
  const alert = await prisma.returnAlert.create({
    data: {
      companyId,
      patientId: pContact.id,
      dueDate: new Date(Date.now() - 2 * 86_400_000),
      reason: "Retorno pendente teste",
    },
  });

  const pFinance = await mkPatient("Finance");
  const receivable = await prisma.receivable.create({
    data: {
      companyId,
      patientId: pFinance.id,
      code: `${tag}-REC`,
      title: "Recebível teste intel",
      status: "OPEN",
      subtotal: 500,
      discount: 0,
      total: 500,
      receivedAmount: 0,
      balance: 500,
    },
  });
  const due = new Date();
  due.setDate(due.getDate() - 15);
  due.setHours(12, 0, 0, 0);
  const installment = await prisma.installment.create({
    data: {
      companyId,
      patientId: pFinance.id,
      receivableId: receivable.id,
      sequence: 1,
      dueDate: due,
      amount: 500,
      receivedAmount: 0,
      balance: 500,
      status: "OVERDUE",
    },
  });

  return {
    tag,
    companyId,
    userId,
    professionalId: professional.id,
    patientIds,
    budgetId: budget.id,
    planId: plan.id,
    planItemId: plan.items[0]?.id,
    appointmentMissedId: missed.id,
    returnAlertId: alert.id,
    installmentId: installment.id,
  };
}

export async function destroyIntelligenceCategoryFixture(
  fixture: IntelligenceCategoryFixture,
): Promise<void> {
  const { companyId, patientIds } = fixture;
  await prisma.intelligenceOpportunityDisposition.deleteMany({
    where: { companyId, patientId: { in: patientIds } },
  });
  await prisma.installment.deleteMany({ where: { companyId, patientId: { in: patientIds } } });
  await prisma.receivable.deleteMany({ where: { companyId, patientId: { in: patientIds } } });
  await prisma.returnAlert.deleteMany({ where: { companyId, patientId: { in: patientIds } } });
  await prisma.appointment.deleteMany({ where: { companyId, patientId: { in: patientIds } } });
  await prisma.treatmentPlanItem.deleteMany({
    where: { companyId, plan: { patientId: { in: patientIds } } },
  });
  await prisma.treatmentPlan.deleteMany({ where: { companyId, patientId: { in: patientIds } } });
  await prisma.treatmentBudget.deleteMany({ where: { companyId, patientId: { in: patientIds } } });
  await prisma.patient.deleteMany({ where: { companyId, id: { in: patientIds } } });
}
