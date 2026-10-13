import { Prisma } from "@prisma/client";

const decimal = (value: number | string | Prisma.Decimal) => new Prisma.Decimal(value);

async function nextPlanCode(tx: Prisma.TransactionClient, companyId: string) {
  const year = new Date().getFullYear();
  const count = await tx.treatmentPlan.count({
    where: { companyId, createdAt: { gte: new Date(year, 0, 1) } },
  });
  return `PLN-${year}-${String(count + 1).padStart(4, "0")}`;
}

async function nextReceivableCode(tx: Prisma.TransactionClient, companyId: string) {
  const count = await tx.receivable.count({ where: { companyId } });
  return `REC-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;
}

/**
 * Liga os itens aprovados a um plano existente ou cria um plano único para o orçamento.
 * Itens já vinculados não são recriados.
 */
export async function syncTreatmentPlanFromBudget(
  tx: Prisma.TransactionClient,
  companyId: string,
  userId: string,
  budgetId: string,
) {
  const budget = await tx.treatmentBudget.findFirst({
    where: { id: budgetId, companyId, deletedAt: null },
    include: {
      items: {
        where: { deletedAt: null, status: "APPROVED" },
        include: { teeth: true },
      },
    },
  });
  if (!budget || budget.items.length === 0) return null;

  let planId = budget.treatmentPlanId;
  if (planId) {
    const current = await tx.treatmentPlan.findFirst({
      where: { id: planId, companyId, patientId: budget.patientId, deletedAt: null },
      select: { id: true },
    });
    if (!current) planId = null;
  }

  let createdPlan = false;
  if (!planId) {
    const plan = await tx.treatmentPlan.create({
      data: {
        companyId,
        patientId: budget.patientId,
        code: await nextPlanCode(tx, companyId),
        title: budget.title,
        notes: budget.notes,
        status: "ACTIVE",
        createdById: userId,
        updatedById: userId,
      },
    });
    planId = plan.id;
    createdPlan = true;
    await tx.treatmentBudget.update({
      where: { id: budget.id },
      data: { treatmentPlanId: plan.id },
    });
    await tx.treatmentPlanEvent.create({
      data: {
        companyId,
        planId: plan.id,
        actorId: userId,
        type: "CREATED",
        after: { budgetId: budget.id, budgetCode: budget.code },
      },
    });
  }

  let added = 0;
  for (const item of budget.items) {
    if (item.treatmentPlanItemId) {
      const linked = await tx.treatmentPlanItem.findFirst({
        where: { id: item.treatmentPlanItemId, companyId, planId, deletedAt: null },
        select: { id: true },
      });
      if (linked) continue;
    }
    const created = await tx.treatmentPlanItem.create({
      data: {
        companyId,
        planId,
        procedureId: item.procedureId,
        odontogramProcedureId: item.odontogramProcedureId,
        professionalId: item.professionalId,
        code: item.code,
        title: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        status: "PLANNED",
        notes: item.notes,
        teeth: {
          create: item.teeth.map((tooth) => ({
            toothNumber: tooth.toothNumber,
            surfaces: tooth.surfaces,
          })),
        },
      },
    });
    await tx.treatmentBudgetItem.update({
      where: { id: item.id },
      data: { treatmentPlanItemId: created.id },
    });
    added += 1;
  }

  if (added > 0 && !createdPlan) {
    await tx.treatmentPlanEvent.create({
      data: {
        companyId,
        planId,
        actorId: userId,
        type: "ITEM_ADDED",
        after: { budgetId: budget.id, budgetCode: budget.code, count: added },
      },
    });
  }

  return planId;
}

/**
 * Cria um recebível em aberto, com uma parcela aguardando confirmação.
 * Se o orçamento já tiver recebível, devolve o existente.
 */
export async function ensureReceivableFromBudget(
  tx: Prisma.TransactionClient,
  companyId: string,
  userId: string,
  budgetId: string,
) {
  const budget = await tx.treatmentBudget.findFirst({
    where: { id: budgetId, companyId, deletedAt: null },
    include: {
      items: {
        where: { deletedAt: null, status: "APPROVED" },
        include: { teeth: true },
      },
    },
  });
  if (!budget) throw new Error("Orçamento não encontrado");
  if (!["APPROVED", "PARTIALLY_APPROVED"].includes(budget.status)) return null;
  if (budget.items.length === 0) return null;

  const existing = await tx.receivable.findFirst({
    where: { budgetId: budget.id, companyId },
  });
  if (existing) return existing;

  const subtotal = budget.items.reduce((sum, item) => sum.plus(item.total), decimal(0));
  if (subtotal.lte(0)) return null;

  const dueDate = new Date();
  dueDate.setHours(12, 0, 0, 0);
  const receivable = await tx.receivable.create({
    data: {
      companyId,
      patientId: budget.patientId,
      budgetId: budget.id,
      code: await nextReceivableCode(tx, companyId),
      title: budget.title,
      notes: budget.notes,
      status: "OPEN",
      subtotal,
      discount: 0,
      total: subtotal,
      receivedAmount: 0,
      balance: subtotal,
      createdById: userId,
      updatedById: userId,
      items: {
        create: budget.items.map((item) => ({
          companyId,
          budgetItemId: item.id,
          description: item.description,
          code: item.code,
          professionalId: item.professionalId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount,
          total: item.total,
          teeth: {
            create: item.teeth.map((tooth) => ({
              toothNumber: tooth.toothNumber,
              surfaces: tooth.surfaces,
            })),
          },
        })),
      },
      installments: {
        create: {
          companyId,
          patientId: budget.patientId,
          sequence: 1,
          dueDate,
          amount: subtotal,
          receivedAmount: 0,
          balance: subtotal,
          status: "PENDING",
        },
      },
    },
  });

  await tx.financeEvent.create({
    data: {
      companyId,
      receivableId: receivable.id,
      actorId: userId,
      type: "RECEIVABLE_CREATED",
      after: { budgetId: budget.id, budgetCode: budget.code, total: subtotal.toFixed(2), awaitingConfirmation: true },
    },
  });

  return receivable;
}

export async function cancelReceivableIfUnpaid(
  tx: Prisma.TransactionClient,
  companyId: string,
  userId: string,
  budgetId: string,
) {
  const receivable = await tx.receivable.findFirst({
    where: { budgetId, companyId, deletedAt: null },
  });
  if (!receivable || receivable.status === "CANCELLED") return;
  if (receivable.receivedAmount.gt(0)) {
    throw new Error("Não é possível cancelar: este orçamento já tem pagamento confirmado.");
  }
  const now = new Date();
  await tx.installment.updateMany({
    where: { receivableId: receivable.id, companyId, deletedAt: null, status: { not: "CANCELLED" } },
    data: { status: "CANCELLED", canceledAt: now },
  });
  await tx.receivable.update({
    where: { id: receivable.id },
    data: { status: "CANCELLED", canceledAt: now, updatedById: userId },
  });
  await tx.financeEvent.create({
    data: {
      companyId,
      receivableId: receivable.id,
      actorId: userId,
      type: "RECEIVABLE_CANCELLED",
      after: { budgetId },
    },
  });
}

export async function syncApprovedBudget(
  tx: Prisma.TransactionClient,
  companyId: string,
  userId: string,
  budgetId: string,
) {
  await syncTreatmentPlanFromBudget(tx, companyId, userId, budgetId);
  await ensureReceivableFromBudget(tx, companyId, userId, budgetId);
}
