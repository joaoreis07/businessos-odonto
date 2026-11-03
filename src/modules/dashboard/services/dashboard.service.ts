import type { Prisma, Role } from "@prisma/client";
import { prisma } from "@/shared/lib/prisma";
import type { DashboardAlert } from "../dto/dashboard.dto";
import { assertTenantId } from "@/shared/lib/tenant";
import { moneyBrl } from "@/modules/finance/utils/finance-status";
import { listIntelligenceOpportunities } from "@/modules/intelligence/services/intelligence.service";
import { STATUS_META } from "@/modules/agenda/utils/agenda.utils";
import { saoPauloDayKey } from "@/modules/reports/utils/reports-period";
import type { DashboardAccess, OperationalDashboardDTO } from "../dto/dashboard.dto";
import { buildDashboardAccess, toIntelligenceAccess } from "../lib/dashboard-access";
import {
  aggregateAppointmentDayKpis,
  buildDaySummary,
} from "../utils/dashboard-metrics";
import {
  fillDailyCounts,
  formatDashboardDateSp,
  resolveDashboardLastDays,
  resolveDashboardMonth,
  resolveDashboardToday,
  saoPauloGreeting,
} from "../utils/dashboard-period";

export type DashboardLoadContext = {
  clinicName: string;
  userDisplayName: string | null;
  role: Role;
  flags: { agenda: boolean; patients: boolean; finance: boolean };
};

function displayName(raw: string | null): string {
  const trimmed = raw?.trim() ?? "";
  if (!trimmed) return "";
  return trimmed
    .toLowerCase()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildQuickActions(access: DashboardAccess): OperationalDashboardDTO["quickActions"] {
  const actions: OperationalDashboardDTO["quickActions"] = [];
  if (access.agenda) {
    actions.push({ id: "open_agenda", label: "Abrir Agenda", href: "/app/agenda" });
    if (access.canManageAgenda) {
      actions.push({ id: "new_appointment", label: "Novo agendamento", href: "/app/agenda" });
    }
  }
  if (access.patients) {
    actions.push({ id: "new_patient", label: "Novo paciente", href: "/app/patients" });
  }
  if (access.finance) {
    actions.push({ id: "open_finance", label: "Abrir Financeiro", href: "/app/finance" });
  }
  if (access.intelligence) {
    actions.push({
      id: "open_intelligence",
      label: "Central de Inteligência",
      href: "/app/intelligence",
    });
  }
  return actions;
}

export async function getOperationalDashboard(
  companyId: string,
  access: DashboardAccess,
  context: DashboardLoadContext,
  now = new Date(),
): Promise<OperationalDashboardDTO> {
  assertTenantId(companyId);
  const today = resolveDashboardToday(now);
  const month = resolveDashboardMonth(now);
  const last7 = resolveDashboardLastDays(7, now);

  const [
    todayAppointments,
    upcomingRows,
    receivedTodayAgg,
    receivedMonthAgg,
    openInstallmentsAgg,
    totalPatients,
    newPatientsMonth,
    activePlans,
    pendingContinuity,
    activityAppointments,
    activityPatients,
    intelligenceBlock,
  ] = await Promise.all([
    access.agenda
      ? prisma.appointment.findMany({
          where: {
            companyId,
            deletedAt: null,
            startsAt: { gte: today.from, lte: today.to },
          },
          select: { status: true },
        })
      : Promise.resolve([]),
    access.agenda
      ? prisma.appointment.findMany({
          where: {
            companyId,
            deletedAt: null,
            startsAt: { gte: now, lte: today.to },
            status: { notIn: ["CANCELED", "COMPLETED", "NO_SHOW"] },
          },
          include: {
            patient: { select: { id: true, name: true } },
            professional: { select: { name: true } },
          },
          orderBy: { startsAt: "asc" },
          take: 8,
        })
      : Promise.resolve([]),
    access.finance
      ? prisma.payment.aggregate({
          where: {
            companyId,
            deletedAt: null,
            paidAt: { gte: today.from, lte: today.to },
          },
          _sum: { amount: true },
        })
      : Promise.resolve({ _sum: { amount: null } }),
    access.finance
      ? prisma.payment.aggregate({
          where: {
            companyId,
            deletedAt: null,
            paidAt: { gte: month.from, lte: month.to },
          },
          _sum: { amount: true },
        })
      : Promise.resolve({ _sum: { amount: null } }),
    access.finance
      ? prisma.installment.aggregate({
          where: {
            companyId,
            deletedAt: null,
            status: { notIn: ["CANCELLED", "PAID"] },
            balance: { gt: 0 },
            receivable: { deletedAt: null },
          },
          _sum: { balance: true },
        })
      : Promise.resolve({ _sum: { balance: null } }),
    access.patients
      ? prisma.patient.count({ where: { companyId, deletedAt: null } })
      : Promise.resolve(0),
    access.patients
      ? prisma.patient.count({
          where: {
            companyId,
            deletedAt: null,
            createdAt: { gte: month.from, lte: month.to },
          },
        })
      : Promise.resolve(0),
    access.treatments
      ? prisma.treatmentPlan.count({
          where: { companyId, deletedAt: null, status: "ACTIVE" },
        })
      : Promise.resolve(0),
    access.treatments
      ? prisma.treatmentPlan.count({
          where: {
            companyId,
            deletedAt: null,
            status: "ACTIVE",
            items: {
              some: {
                deletedAt: null,
                status: { in: ["IN_PROGRESS", "SCHEDULED"] },
              },
            },
          },
        })
      : Promise.resolve(0),
    access.agenda
      ? prisma.appointment.findMany({
          where: {
            companyId,
            deletedAt: null,
            startsAt: { gte: last7.from, lte: last7.to },
          },
          select: { startsAt: true, status: true },
        })
      : Promise.resolve([]),
    access.patients
      ? prisma.patient.findMany({
          where: {
            companyId,
            deletedAt: null,
            createdAt: { gte: last7.from, lte: last7.to },
          },
          select: { createdAt: true },
        })
      : Promise.resolve([]),
    access.intelligence
      ? listIntelligenceOpportunities({
          companyId,
          access: toIntelligenceAccess(context.role),
          page: 1,
          pageSize: 5,
        })
      : Promise.resolve(null),
  ]);

  const kpis = access.agenda ? aggregateAppointmentDayKpis(todayAppointments) : null;

  const apptMap = new Map<string, number>();
  let completedToday = 0;
  for (const row of activityAppointments) {
    const key = saoPauloDayKey(row.startsAt);
    apptMap.set(key, (apptMap.get(key) ?? 0) + 1);
    if (row.status === "COMPLETED" && key === saoPauloDayKey(now)) {
      completedToday += 1;
    }
  }

  const patientMap = new Map<string, number>();
  for (const row of activityPatients) {
    const key = saoPauloDayKey(row.createdAt);
    patientMap.set(key, (patientMap.get(key) ?? 0) + 1);
  }

  return {
    generatedAt: now.toISOString(),
    dateLabelSp: formatDashboardDateSp(now),
    greeting: saoPauloGreeting(now),
    clinicName: context.clinicName,
    userDisplayName: displayName(context.userDisplayName),
    daySummary: kpis ? buildDaySummary(kpis) : null,
    agendaToday: access.agenda && kpis
      ? {
          kpis,
          upcoming: upcomingRows.map((row) => ({
            id: row.id,
            startsAt: row.startsAt.toISOString(),
            endsAt: row.endsAt.toISOString(),
            patientId: row.patient.id,
            patientName: row.patient.name,
            professionalName: row.professional.name,
            status: row.status,
            statusLabel: STATUS_META[row.status].label,
          })),
        }
      : null,
    finance: access.finance
      ? {
          receivedToday: moneyBrl.format(Number(receivedTodayAgg._sum.amount ?? 0)),
          receivedMonth: moneyBrl.format(Number(receivedMonthAgg._sum.amount ?? 0)),
          toReceive: moneyBrl.format(Number(openInstallmentsAgg._sum.balance ?? 0)),
        }
      : null,
    patients: access.patients
      ? {
          totalRegistered: totalPatients,
          newInMonth: newPatientsMonth,
        }
      : null,
    treatments: access.treatments
      ? {
          activePlans,
          pendingContinuity,
        }
      : null,
    intelligence: intelligenceBlock
      ? {
          totalOpen: intelligenceBlock.total,
          highlights: intelligenceBlock.items,
          countsByCategory: intelligenceBlock.countsByCategory,
        }
      : null,
    activity:
      access.agenda || access.patients
        ? {
            appointmentsLast7Days: access.agenda
              ? fillDailyCounts(last7.from, last7.to, apptMap)
              : fillDailyCounts(last7.from, last7.to, new Map()),
            newPatientsLast7Days: access.patients
              ? fillDailyCounts(last7.from, last7.to, patientMap)
              : fillDailyCounts(last7.from, last7.to, new Map()),
            completedToday: access.agenda ? completedToday : 0,
          }
        : null,
    quickActions: buildQuickActions(access),
  };
}

export { buildDashboardAccess };

const overdueInstallmentWhere = (companyId: string, now: Date): Prisma.InstallmentWhereInput => ({
  companyId,
  deletedAt: null,
  status: { notIn: ["PAID", "CANCELLED"] },
  balance: { gt: 0 },
  OR: [{ status: "OVERDUE" }, { dueDate: { lt: now } }],
});

export async function getShellAlerts(
  companyId: string,
  access: { patients: boolean; finance: boolean },
): Promise<DashboardAlert[]> {
  assertTenantId(companyId);
  const now = new Date();

  const [overdueCount, returnAlerts] = await Promise.all([
    access.finance
      ? prisma.installment.count({ where: overdueInstallmentWhere(companyId, now) })
      : Promise.resolve(0),
    access.patients
      ? prisma.returnAlert.findMany({
          where: { companyId, deletedAt: null, completedAt: null, dueDate: { lte: now } },
          include: { patient: { select: { id: true, name: true } } },
          take: 4,
          orderBy: { dueDate: "asc" },
        })
      : Promise.resolve([]),
  ]);

  return [
    ...(overdueCount > 0
      ? [
          {
            id: "overdue",
            title: `${overdueCount} parcela(s) vencida(s)`,
            description: "Há contas a receber em atraso.",
            href: "/app/finance",
          },
        ]
      : []),
    ...returnAlerts.map((alert) => ({
      id: alert.id,
      title: `Retorno: ${alert.patient.name}`,
      description: alert.reason || "Paciente com retorno pendente.",
      href: `/app/patients?patientId=${alert.patient.id}`,
    })),
  ];
}
