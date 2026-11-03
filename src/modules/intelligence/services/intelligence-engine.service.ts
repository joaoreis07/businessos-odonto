import type { IntelligenceCategory, Prisma } from "@prisma/client";
import { prisma } from "@/shared/lib/prisma";
import type { IntelligenceAccess } from "./intelligence.service";
import type { IntelligenceOpportunityDTO } from "../dto/intelligence.dto";
import { INTELLIGENCE_CATEGORY_LABELS } from "../dto/intelligence.dto";
import {
  ACTIVE_FUTURE_STATUSES,
  COMPLETED_VISIT_STATUSES,
  MISSED_LOOKBACK_DAYS,
  MISSED_STATUSES,
  appointmentResolvedAfterMissed,
  daysSince,
  longAbsenceReason,
  priorityDaysOverdue,
  priorityLongAbsence,
} from "./intelligence-engine.rules";

function formatMoney(value: Prisma.Decimal): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    Number(value.toFixed(2)),
  );
}

function baseActions(patientId: string): IntelligenceOpportunityDTO["actions"] {
  return [
    { kind: "VIEW_PATIENT", label: "Ver paciente", href: `/app/patients/${patientId}` },
    { kind: "SCHEDULE", label: "Agendar", href: "/app/agenda" },
  ];
}

export async function collectIntelligenceOpportunities(input: {
  companyId: string;
  recallDays: number;
  access: IntelligenceAccess;
  now?: Date;
}): Promise<IntelligenceOpportunityDTO[]> {
  const now = input.now ?? new Date();
  const { companyId, recallDays, access } = input;
  const items: IntelligenceOpportunityDTO[] = [];

  const tenantPatient = {
    companyId,
    deletedAt: null,
    isActive: true,
    status: "ACTIVE" as const,
  };

  if (access.canViewPatients) {
    const patients = await prisma.patient.findMany({
      where: tenantPatient,
      select: {
        id: true,
        name: true,
        phone: true,
        createdAt: true,
        appointments: {
          where: { deletedAt: null },
          select: {
            id: true,
            startsAt: true,
            status: true,
            procedure: true,
            title: true,
            professionalId: true,
            professional: { select: { name: true } },
          },
          orderBy: { startsAt: "desc" },
          take: 48,
        },
      },
    });

    for (const patient of patients) {
      const completed = patient.appointments
        .filter((row) => COMPLETED_VISIT_STATUSES.includes(row.status as "COMPLETED"))
        .sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime());
      const lastVisit = completed[0];
      if (!lastVisit) continue;
      const referenceDate = lastVisit.startsAt;
      const days = daysSince(referenceDate, now);
      if (days < recallDays) continue;

      const reason = longAbsenceReason(days, recallDays, true);

      items.push({
        dedupeKey: `long_absence:${patient.id}`,
        category: "LONG_ABSENCE",
        categoryLabel: INTELLIGENCE_CATEGORY_LABELS.LONG_ABSENCE,
        priority: priorityLongAbsence(days, recallDays),
        status: "PENDING",
        patientId: patient.id,
        patientName: patient.name,
        patientPhone: patient.phone,
        identifiedAt: now.toISOString(),
        reason,
        dataSource: "Appointment (COMPLETED)",
        contextDate: referenceDate.toISOString(),
        contextLabel: lastVisit.procedure ?? lastVisit.title ?? null,
        amountLabel: null,
        professionalId: lastVisit.professionalId ?? null,
        professionalName: lastVisit.professional.name ?? null,
        entityType: "Appointment",
        entityId: lastVisit.id,
        dispositionId: null,
        actions: baseActions(patient.id),
      });
    }

    const futureByPatient = new Map<string, boolean>();
    const futureRows = await prisma.appointment.findMany({
      where: {
        companyId,
        deletedAt: null,
        startsAt: { gt: now },
        status: { in: [...ACTIVE_FUTURE_STATUSES] },
        patient: tenantPatient,
      },
      select: { patientId: true },
    });
    for (const row of futureRows) futureByPatient.set(row.patientId, true);

    const activePlans = await prisma.treatmentPlan.findMany({
      where: { companyId, deletedAt: null, status: "ACTIVE", patient: tenantPatient },
      include: {
        patient: { select: { id: true, name: true, phone: true } },
        responsibleProfessional: { select: { id: true, name: true } },
        items: {
          where: { deletedAt: null, status: { in: ["PLANNED", "SCHEDULED", "IN_PROGRESS"] } },
          select: { id: true, title: true, status: true },
        },
      },
    });

    for (const plan of activePlans) {
      if (plan.items.length === 0) continue;
      if (futureByPatient.get(plan.patientId)) continue;
      const pendingCount = plan.items.length;
      items.push({
        dedupeKey: `no_next_appt:${plan.patientId}:${plan.id}`,
        category: "NO_NEXT_APPOINTMENT",
        categoryLabel: INTELLIGENCE_CATEGORY_LABELS.NO_NEXT_APPOINTMENT,
        priority: pendingCount >= 3 ? "HIGH" : "MEDIUM",
        status: "PENDING",
        patientId: plan.patientId,
        patientName: plan.patient.name,
        patientPhone: plan.patient.phone,
        identifiedAt: now.toISOString(),
        reason: `Plano "${plan.title}" ativo com ${pendingCount} etapa(s) pendente(s) e sem consulta futura marcada.`,
        dataSource: "TreatmentPlan + Appointment",
        contextDate: plan.updatedAt.toISOString(),
        contextLabel: plan.title,
        amountLabel: null,
        professionalId: plan.responsibleProfessional?.id ?? null,
        professionalName: plan.responsibleProfessional?.name ?? null,
        entityType: "TreatmentPlan",
        entityId: plan.id,
        dispositionId: null,
        actions: baseActions(plan.patientId),
      });
    }
  }

  if (access.canViewBudgets) {
    const sentBudgets = await prisma.treatmentBudget.findMany({
      where: {
        companyId,
        deletedAt: null,
        status: "SENT",
        sentAt: { not: null },
        patient: tenantPatient,
      },
      include: {
        patient: { select: { id: true, name: true, phone: true } },
        createdBy: { select: { name: true } },
      },
    });

    for (const budget of sentBudgets) {
      const sentAt = budget.sentAt!;
      const days = daysSince(sentAt, now);
      items.push({
        dedupeKey: `budget_no_response:${budget.id}`,
        category: "BUDGET_NO_RESPONSE",
        categoryLabel: INTELLIGENCE_CATEGORY_LABELS.BUDGET_NO_RESPONSE,
        priority: priorityDaysOverdue(days),
        status: "PENDING",
        patientId: budget.patientId,
        patientName: budget.patient.name,
        patientPhone: budget.patient.phone,
        identifiedAt: now.toISOString(),
        reason: `Orçamento "${budget.title}" enviado há ${days} dia(s) sem resposta.`,
        dataSource: "TreatmentBudget (SENT)",
        contextDate: sentAt.toISOString(),
        contextLabel: budget.code,
        amountLabel: formatMoney(budget.total),
        professionalId: null,
        professionalName: budget.createdBy?.name ?? null,
        entityType: "TreatmentBudget",
        entityId: budget.id,
        dispositionId: null,
        actions: [
          ...baseActions(budget.patientId),
          {
            kind: "VIEW_BUDGET",
            label: "Ver orçamento",
            href: `/app/patients/${budget.patientId}?tab=orcamentos&budgetId=${budget.id}`,
          },
        ],
      });
    }

    // Orçamento aprovado sem recebível: syncApprovedBudget deveria criar via ensureReceivableFromBudget.
    // Ausência aqui indica inconsistência de integração — não exibir como oportunidade comercial.

    const planItems = await prisma.treatmentPlanItem.findMany({
      where: {
        companyId,
        deletedAt: null,
        status: "PLANNED",
        plan: { deletedAt: null, status: "ACTIVE", patient: tenantPatient },
        OR: [
          { budgetItem: null },
          { budgetItem: { deletedAt: null, status: "APPROVED" } },
        ],
      },
      include: {
        plan: {
          select: {
            id: true,
            title: true,
            patient: { select: { id: true, name: true, phone: true } },
          },
        },
        professional: { select: { id: true, name: true } },
        budgetItem: { select: { status: true } },
      },
    });

    for (const item of planItems) {
      items.push({
        dedupeKey: `commercial_plan_item:${item.id}`,
        category: "COMMERCIAL_OPPORTUNITY",
        categoryLabel: INTELLIGENCE_CATEGORY_LABELS.COMMERCIAL_OPPORTUNITY,
        priority: "LOW",
        status: "PENDING",
        patientId: item.plan.patient.id,
        patientName: item.plan.patient.name,
        patientPhone: item.plan.patient.phone,
        identifiedAt: now.toISOString(),
        reason: `Etapa "${item.title}" registrada no plano "${item.plan.title}" aguardando início${item.budgetItem ? " (item aprovado no orçamento)" : ""}.`,
        dataSource: "TreatmentPlanItem (PLANNED)",
        contextDate: item.createdAt.toISOString(),
        contextLabel: item.plan.title,
        amountLabel: item.unitPrice ? formatMoney(item.unitPrice) : null,
        professionalId: item.professional?.id ?? null,
        professionalName: item.professional?.name ?? null,
        entityType: "TreatmentPlanItem",
        entityId: item.id,
        dispositionId: null,
        actions: [
          ...baseActions(item.plan.patient.id),
          {
            kind: "VIEW_PATIENT",
            label: "Ver plano",
            href: `/app/patients/${item.plan.patient.id}?tab=tratamentos`,
          },
        ],
      });
    }
  }

  if (access.canViewAgenda) {
    const lookback = new Date(now);
    lookback.setDate(lookback.getDate() - MISSED_LOOKBACK_DAYS);

    const missed = await prisma.appointment.findMany({
      where: {
        companyId,
        deletedAt: null,
        startsAt: { gte: lookback, lt: now },
        status: { in: [...MISSED_STATUSES] },
        patient: tenantPatient,
      },
      include: {
        patient: { select: { id: true, name: true, phone: true } },
        professional: { select: { id: true, name: true } },
      },
      orderBy: { startsAt: "desc" },
    });

    const missedPatientIds = [...new Set(missed.map((row) => row.patientId))];
    const followUpRows =
      missedPatientIds.length > 0
        ? await prisma.appointment.findMany({
            where: {
              companyId,
              deletedAt: null,
              patientId: { in: missedPatientIds },
            },
            select: { patientId: true, startsAt: true, status: true },
          })
        : [];
    const followUpsByPatient = new Map<string, { startsAt: Date; status: string }[]>();
    for (const row of followUpRows) {
      const list = followUpsByPatient.get(row.patientId) ?? [];
      list.push(row);
      followUpsByPatient.set(row.patientId, list);
    }

    for (const appt of missed) {
      const siblings = followUpsByPatient.get(appt.patientId) ?? [];
      if (appointmentResolvedAfterMissed(appt.startsAt, siblings)) continue;

      const label =
        appt.status === "NO_SHOW"
          ? "Paciente não compareceu à consulta."
          : "Consulta cancelada sem remarcação futura.";
      items.push({
        dedupeKey: `missed:${appt.id}`,
        category: "MISSED_OR_CANCELED",
        categoryLabel: INTELLIGENCE_CATEGORY_LABELS.MISSED_OR_CANCELED,
        priority: appt.status === "NO_SHOW" ? "HIGH" : "MEDIUM",
        status: "PENDING",
        patientId: appt.patientId,
        patientName: appt.patient.name,
        patientPhone: appt.patient.phone,
        identifiedAt: now.toISOString(),
        reason: appt.cancelReason ? `${label} Motivo: ${appt.cancelReason}` : label,
        dataSource: "Appointment",
        contextDate: appt.startsAt.toISOString(),
        contextLabel: appt.procedure ?? appt.title ?? null,
        amountLabel: null,
        professionalId: appt.professionalId,
        professionalName: appt.professional.name,
        entityType: "Appointment",
        entityId: appt.id,
        dispositionId: null,
        actions: baseActions(appt.patientId),
      });
    }
  }

  if (access.canViewFinance) {
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const installments = await prisma.installment.findMany({
      where: {
        companyId,
        deletedAt: null,
        status: { in: ["PENDING", "PARTIALLY_PAID", "OVERDUE"] },
        dueDate: { lt: startOfToday },
        receivable: { deletedAt: null, status: { notIn: ["PAID", "CANCELLED"] } },
        patient: tenantPatient,
      },
      include: {
        patient: { select: { id: true, name: true, phone: true } },
        receivable: { select: { id: true, code: true, title: true } },
      },
      orderBy: { dueDate: "asc" },
    });

    for (const inst of installments) {
      const days = daysSince(inst.dueDate, startOfToday);
      items.push({
        dedupeKey: `finance:${inst.id}`,
        category: "FINANCE_OVERDUE",
        categoryLabel: INTELLIGENCE_CATEGORY_LABELS.FINANCE_OVERDUE,
        priority: priorityDaysOverdue(days),
        status: "PENDING",
        patientId: inst.patientId,
        patientName: inst.patient.name,
        patientPhone: inst.patient.phone,
        identifiedAt: now.toISOString(),
        reason: `Parcela ${inst.sequence} vencida há ${days} dia(s).`,
        dataSource: "Installment",
        contextDate: inst.dueDate.toISOString(),
        contextLabel: inst.receivable.title,
        amountLabel: formatMoney(inst.balance),
        professionalId: null,
        professionalName: null,
        entityType: "Installment",
        entityId: inst.id,
        dispositionId: null,
        actions: [
          { kind: "VIEW_PATIENT", label: "Ver paciente", href: `/app/patients/${inst.patientId}` },
          {
            kind: "VIEW_FINANCE",
            label: "Ver financeiro",
            href: `/app/patients/${inst.patientId}?tab=financeiro`,
          },
          ...(access.canReceiveFinance
            ? [
                {
                  kind: "REGISTER_PAYMENT" as const,
                  label: "Registrar pagamento",
                  href: `/app/patients/${inst.patientId}?tab=financeiro&installmentId=${inst.id}`,
                  requiresManage: true,
                },
              ]
            : []),
        ],
      });
    }
  }

  if (access.canViewAgenda) {
    const alerts = await prisma.returnAlert.findMany({
      where: {
        companyId,
        deletedAt: null,
        completedAt: null,
        patient: tenantPatient,
      },
      include: { patient: { select: { id: true, name: true, phone: true } } },
      orderBy: { dueDate: "asc" },
    });

    for (const alert of alerts) {
      const overdue = alert.dueDate.getTime() < now.getTime();
      items.push({
        dedupeKey: `contact:${alert.id}`,
        category: "NEEDS_CONTACT",
        categoryLabel: INTELLIGENCE_CATEGORY_LABELS.NEEDS_CONTACT,
        priority: overdue ? "HIGH" : "MEDIUM",
        status: "PENDING",
        patientId: alert.patientId,
        patientName: alert.patient.name,
        patientPhone: alert.patient.phone,
        identifiedAt: now.toISOString(),
        reason: alert.reason ?? "Alerta de retorno pendente de contato.",
        dataSource: "ReturnAlert",
        contextDate: alert.dueDate.toISOString(),
        contextLabel: alert.notes,
        amountLabel: null,
        professionalId: null,
        professionalName: null,
        entityType: "ReturnAlert",
        entityId: alert.id,
        dispositionId: null,
        actions: [
          ...baseActions(alert.patientId),
          ...(access.canManageAgenda
            ? [
                {
                  kind: "COMPLETE_RETURN" as const,
                  label: "Concluir alerta",
                  requiresManage: true,
                },
              ]
            : []),
        ],
      });
    }
  }

  return items;
}

export function filterOpportunitiesByCategory(
  items: IntelligenceOpportunityDTO[],
  category?: IntelligenceCategory,
): IntelligenceOpportunityDTO[] {
  if (!category) return items;
  return items.filter((item) => item.category === category);
}
