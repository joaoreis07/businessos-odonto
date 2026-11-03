import { Prisma, type AppointmentStatus, type PatientStatus } from "@prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { assertTenantId } from "@/shared/lib/tenant";
import type { z } from "zod";
import type { ReportsComparisonRow, ReportsDashboardDTO } from "../dto/reports.dto";
import type { reportsDashboardSchema } from "../schemas/reports.schemas";
import { previousReportsPeriod, resolveReportsPeriod, saoPauloDayKey, saoPauloMonthKey } from "../utils/reports-period";
import {
  attendanceRatePercent,
  budgetApprovalRatePercent,
  buildHeatmapGrid,
  fillDailySeries,
  fillMonthlySeries,
  retentionRatePercent,
  saoPauloHeatmapSlot,
} from "../utils/reports-metrics";

export type ReportsAccess = {
  patients: boolean;
  agenda: boolean;
  budgets: boolean;
  treatments: boolean;
};

type DashboardInput = z.infer<typeof reportsDashboardSchema>;

const PATIENT_STATUS_LABEL: Record<PatientStatus, string> = {
  ACTIVE: "Ativo",
  INACTIVE: "Inativo",
  BLOCKED: "Bloqueado",
};

const APPOINTMENT_STATUS_LABEL: Record<AppointmentStatus, string> = {
  SCHEDULED: "Agendado",
  CONFIRMED: "Confirmado",
  WAITING: "Aguardando",
  IN_PROGRESS: "Em atendimento",
  COMPLETED: "Concluído",
  CANCELED: "Cancelado",
  NO_SHOW: "Falta",
};

const PROCEDURE_DONE_STATUS = ["COMPLETED", "RESOLVED"] as const;
const APPROVED_BUDGET_STATUSES = ["APPROVED", "PARTIALLY_APPROVED", "COMPLETED"] as const;

const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function appointmentWhere(
  companyId: string,
  from: Date,
  to: Date,
  professionalId?: string,
  status?: AppointmentStatus,
): Prisma.AppointmentWhereInput {
  return {
    companyId,
    deletedAt: null,
    startsAt: { gte: from, lte: to },
    ...(professionalId ? { professionalId } : {}),
    ...(status ? { status } : {}),
  };
}

async function countReturningPatients(
  companyId: string,
  from: Date,
  to: Date,
  professionalId?: string,
): Promise<number> {
  const rows = await prisma.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(DISTINCT a."patientId")::bigint AS count
    FROM "Appointment" a
    WHERE a."companyId" = ${companyId}
      AND a."deletedAt" IS NULL
      AND a.status = 'COMPLETED'::"AppointmentStatus"
      AND a."startsAt" >= ${from}
      AND a."startsAt" <= ${to}
      ${professionalId ? Prisma.sql`AND a."professionalId" = ${professionalId}` : Prisma.empty}
      AND EXISTS (
        SELECT 1 FROM "Appointment" prev
        WHERE prev."patientId" = a."patientId"
          AND prev."companyId" = ${companyId}
          AND prev."deletedAt" IS NULL
          AND prev.status = 'COMPLETED'::"AppointmentStatus"
          AND prev."startsAt" < ${from}
      )
  `;
  return Number(rows[0]?.count ?? 0);
}

async function countDistinctAttended(
  companyId: string,
  from: Date,
  to: Date,
  professionalId?: string,
): Promise<number> {
  const groups = await prisma.appointment.groupBy({
    by: ["patientId"],
    where: {
      ...appointmentWhere(companyId, from, to, professionalId),
      status: "COMPLETED",
    },
  });
  return groups.length;
}

export async function listReportsProfessionals(companyId: string) {
  assertTenantId(companyId);
  return prisma.professional.findMany({
    where: { companyId, deletedAt: null, active: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
}

export async function getReportsDashboard(
  companyId: string,
  access: ReportsAccess,
  input: DashboardInput = {},
): Promise<ReportsDashboardDTO> {
  assertTenantId(companyId);
  const period = resolveReportsPeriod(input);
  const { from, to } = period;
  const professionalId = input.professionalId;

  const limitations: ReportsDashboardDTO["limitations"] = [
    {
      code: "PATIENT_ORIGIN",
      message: "Origem do paciente não está registrada no cadastro atual.",
    },
    {
      code: "APPOINTMENT_RESCHEDULE",
      message: "Reagendamentos não possuem histórico dedicado no modelo de agenda.",
    },
    {
      code: "BUDGET_EXPIRED",
      message: "Orçamentos expirados não possuem status ou data de expiração no modelo.",
    },
    {
      code: "INVENTORY",
      message: "Módulo de estoque sem modelos de movimentação no banco de dados.",
    },
  ];

  const professionals = await listReportsProfessionals(companyId);

  const emptyOverview: ReportsDashboardDTO["overview"] = {
    totalPatients: null,
    newPatients: null,
    attendedPatients: null,
    returningPatients: null,
    appointmentsTotal: null,
    appointmentsCompleted: null,
    attendanceRate: null,
    proceduresDone: null,
    budgetsSent: null,
    budgetApprovalRate: null,
    treatmentsActive: null,
    comparisons: [],
  };

  let overview = { ...emptyOverview };
  let patientsBlock: ReportsDashboardDTO["patients"] = null;
  let appointmentsBlock: ReportsDashboardDTO["appointments"] = null;
  let proceduresBlock: ReportsDashboardDTO["procedures"] = null;
  let treatmentsBlock: ReportsDashboardDTO["treatments"] = null;
  let budgetsBlock: ReportsDashboardDTO["budgets"] = null;
  let teamBlock: ReportsDashboardDTO["team"] = null;

  if (access.patients) {
    const [totalPatients, newPatients, attendedPatients, returningPatients, statusGroups, newByDay] =
      await Promise.all([
        prisma.patient.count({ where: { companyId, deletedAt: null } }),
        prisma.patient.count({
          where: { companyId, deletedAt: null, createdAt: { gte: from, lte: to } },
        }),
        countDistinctAttended(companyId, from, to, professionalId),
        countReturningPatients(companyId, from, to, professionalId),
        prisma.patient.groupBy({
          by: ["status"],
          where: { companyId, deletedAt: null },
          _count: { _all: true },
        }),
        prisma.patient.findMany({
          where: { companyId, deletedAt: null, createdAt: { gte: from, lte: to } },
          select: { createdAt: true },
        }),
      ]);

    const newAttended =
      attendedPatients > 0 ? Math.max(0, attendedPatients - returningPatients) : 0;

    const regMap = new Map<string, number>();
    for (const row of newByDay) {
      const key = saoPauloDayKey(row.createdAt);
      regMap.set(key, (regMap.get(key) ?? 0) + 1);
    }

    const attendedRows = access.agenda
      ? await prisma.appointment.findMany({
          where: {
            ...appointmentWhere(companyId, from, to, professionalId),
            status: "COMPLETED",
          },
          select: { startsAt: true, patientId: true },
        })
      : [];

    const attendedByDay = new Map<string, Set<string>>();
    for (const row of attendedRows) {
      const key = saoPauloDayKey(row.startsAt);
      if (!attendedByDay.has(key)) attendedByDay.set(key, new Set());
      attendedByDay.get(key)?.add(row.patientId);
    }
    const attendedMap = new Map<string, number>();
    for (const [key, set] of attendedByDay) {
      attendedMap.set(key, set.size);
    }

    patientsBlock = {
      statusDistribution: statusGroups.map((g) => ({
        status: g.status,
        label: PATIENT_STATUS_LABEL[g.status],
        count: g._count._all,
      })),
      registrationsSeries: fillDailySeries(from, to, regMap),
      attendedSeries: fillDailySeries(from, to, attendedMap),
      newAttended: attendedPatients > 0 ? newAttended : null,
      returningAttended: attendedPatients > 0 ? returningPatients : null,
      retentionRate: retentionRatePercent(returningPatients, attendedPatients),
    };

    overview = {
      ...overview,
      totalPatients,
      newPatients,
      attendedPatients,
      returningPatients,
    };
  }

  if (access.agenda) {
    const baseWhere = appointmentWhere(
      companyId,
      from,
      to,
      professionalId,
      input.appointmentStatus,
    );

    const [total, completed, confirmed, noShow, canceled, statusGroups, apptRows] =
      await Promise.all([
        prisma.appointment.count({ where: baseWhere }),
        prisma.appointment.count({ where: { ...baseWhere, status: "COMPLETED" } }),
        prisma.appointment.count({ where: { ...baseWhere, status: "CONFIRMED" } }),
        prisma.appointment.count({ where: { ...baseWhere, status: "NO_SHOW" } }),
        prisma.appointment.count({ where: { ...baseWhere, status: "CANCELED" } }),
        prisma.appointment.groupBy({
          by: ["status"],
          where: baseWhere,
          _count: { _all: true },
        }),
        prisma.appointment.findMany({
          where: {
            companyId,
            deletedAt: null,
            startsAt: { gte: from, lte: to },
            status: { not: "CANCELED" },
            ...(professionalId ? { professionalId } : {}),
            ...(input.appointmentStatus ? { status: input.appointmentStatus } : {}),
          },
          select: { startsAt: true, status: true },
        }),
      ]);

    const rate = attendanceRatePercent(completed, noShow);

    const evoMap = new Map<string, number>();
    const weekdayCounts = [0, 0, 0, 0, 0, 0, 0];
    const heatSlots: { dayOfWeek: number; hour: number }[] = [];

    for (const row of apptRows) {
      const key = saoPauloDayKey(row.startsAt);
      evoMap.set(key, (evoMap.get(key) ?? 0) + 1);
      const sp = saoPauloHeatmapSlot(row.startsAt);
      weekdayCounts[sp.dayOfWeek] += 1;
      heatSlots.push(sp);
    }

    const heatmap = buildHeatmapGrid(heatSlots);
    const heatmapMax = heatmap.reduce((max, cell) => Math.max(max, cell.count), 0);

    appointmentsBlock = {
      total,
      completed,
      confirmed,
      noShow,
      canceled,
      attendanceRate: rate,
      statusDistribution: statusGroups.map((g) => ({
        status: g.status,
        label: APPOINTMENT_STATUS_LABEL[g.status],
        count: g._count._all,
      })),
      evolutionSeries: fillDailySeries(from, to, evoMap),
      weekdaySeries: WEEKDAY_LABELS.map((name, index) => ({
        name,
        count: weekdayCounts[index] ?? 0,
      })),
      heatmap,
      heatmapMax,
    };

    overview = {
      ...overview,
      appointmentsTotal: total,
      appointmentsCompleted: completed,
      attendanceRate: rate,
    };
  }

  if (access.agenda || access.treatments) {
    const procedureWhere: Prisma.OdontogramProcedureWhereInput = {
      companyId,
      deletedAt: null,
      status: { in: [...PROCEDURE_DONE_STATUS] },
      completedAt: { gte: from, lte: to },
      ...(professionalId ? { professionalId } : {}),
    };

    const [procTotal, topProcs, procRows, byProf] = await Promise.all([
      prisma.odontogramProcedure.count({ where: procedureWhere }),
      prisma.odontogramProcedure.groupBy({
        by: ["title"],
        where: procedureWhere,
        _count: { title: true },
        orderBy: { _count: { title: "desc" } },
        take: 12,
      }),
      prisma.odontogramProcedure.findMany({
        where: procedureWhere,
        select: { completedAt: true },
      }),
      prisma.odontogramProcedure.groupBy({
        by: ["professionalId"],
        where: { ...procedureWhere, professionalId: { not: null } },
        _count: { professionalId: true },
      }),
    ]);

    const profIds = byProf.map((r) => r.professionalId).filter(Boolean) as string[];
    const profNames =
      profIds.length > 0
        ? await prisma.professional.findMany({
            where: { companyId, id: { in: profIds } },
            select: { id: true, name: true },
          })
        : [];
    const nameById = new Map(profNames.map((p) => [p.id, p.name]));

    const procEvo = new Map<string, number>();
    const procMonth = new Map<string, number>();
    for (const row of procRows) {
      if (!row.completedAt) continue;
      const d = row.completedAt;
      const key = saoPauloDayKey(d);
      procEvo.set(key, (procEvo.get(key) ?? 0) + 1);
      const mk = saoPauloMonthKey(d);
      procMonth.set(mk, (procMonth.get(mk) ?? 0) + 1);
    }

    const planItems = access.treatments
      ? await prisma.treatmentPlanItem.findMany({
          where: {
            companyId,
            deletedAt: null,
            status: "COMPLETED",
            completedAt: { gte: from, lte: to },
            procedureId: { not: null },
          },
          select: {
            procedure: { select: { category: true } },
          },
        })
      : [];

    const catMap = new Map<string, number>();
    for (const item of planItems) {
      const cat = item.procedure?.category?.trim() || "Sem categoria";
      catMap.set(cat, (catMap.get(cat) ?? 0) + 1);
    }

    proceduresBlock = {
      total: procTotal,
      top: topProcs.map((r) => ({ name: r.title, count: r._count.title })),
      byCategory: Array.from(catMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
      evolutionSeries: fillDailySeries(from, to, procEvo),
      monthlySeries: fillMonthlySeries(from, to, procMonth),
      byProfessional: byProf.map((r) => ({
        name: r.professionalId ? (nameById.get(r.professionalId) ?? "Profissional") : "—",
        count: r._count.professionalId,
      })),
    };

    overview = { ...overview, proceduresDone: procTotal };
  }

  if (access.treatments) {
    const [active, completedPortfolio, cancelled, startedInPeriod, completedInPeriod, pendingItems] =
      await Promise.all([
        prisma.treatmentPlan.count({
          where: { companyId, deletedAt: null, status: "ACTIVE" },
        }),
        prisma.treatmentPlan.count({
          where: { companyId, deletedAt: null, status: "COMPLETED" },
        }),
        prisma.treatmentPlan.count({
          where: { companyId, deletedAt: null, status: "CANCELLED" },
        }),
        prisma.treatmentPlan.count({
          where: {
            companyId,
            deletedAt: null,
            createdAt: { gte: from, lte: to },
          },
        }),
        prisma.treatmentPlan.count({
          where: {
            companyId,
            deletedAt: null,
            status: "COMPLETED",
            updatedAt: { gte: from, lte: to },
          },
        }),
        prisma.treatmentPlanItem.count({
          where: {
            companyId,
            deletedAt: null,
            status: { in: ["PLANNED", "SCHEDULED", "IN_PROGRESS"] },
          },
        }),
      ]);

    treatmentsBlock = {
      active,
      completedPortfolio,
      cancelled,
      startedInPeriod,
      completedInPeriod,
      pendingItems,
    };

    overview = { ...overview, treatmentsActive: active };
  }

  if (access.budgets) {
    const sentWhere = {
      companyId,
      deletedAt: null,
      sentAt: { gte: from, lte: to },
    };

    const [sentInPeriod, approvedInPeriod, rejectedInPeriod, pendingInPeriod, canceledInPeriod, cohortRows, sentRows, approvedRows] =
      await Promise.all([
        prisma.treatmentBudget.count({ where: sentWhere }),
        prisma.treatmentBudget.count({
          where: {
            companyId,
            deletedAt: null,
            approvedAt: { gte: from, lte: to },
            status: { in: [...APPROVED_BUDGET_STATUSES] },
          },
        }),
        prisma.treatmentBudget.count({
          where: {
            companyId,
            deletedAt: null,
            status: "REJECTED",
            updatedAt: { gte: from, lte: to },
          },
        }),
        prisma.treatmentBudget.count({
          where: { ...sentWhere, status: "SENT" },
        }),
        prisma.treatmentBudget.count({
          where: {
            companyId,
            deletedAt: null,
            status: "CANCELED",
            OR: [
              { canceledAt: { gte: from, lte: to } },
              { canceledAt: null, updatedAt: { gte: from, lte: to } },
            ],
          },
        }),
        prisma.treatmentBudget.findMany({
          where: sentWhere,
          select: { status: true },
        }),
        prisma.treatmentBudget.findMany({
          where: sentWhere,
          select: { sentAt: true },
        }),
        prisma.treatmentBudget.findMany({
          where: {
            companyId,
            deletedAt: null,
            approvedAt: { gte: from, lte: to },
            status: { in: [...APPROVED_BUDGET_STATUSES] },
          },
          select: { approvedAt: true },
        }),
      ]);

    const cohortApproved = cohortRows.filter((b) =>
      APPROVED_BUDGET_STATUSES.includes(b.status as (typeof APPROVED_BUDGET_STATUSES)[number]),
    ).length;

    const sentEvo = new Map<string, number>();
    for (const row of sentRows) {
      if (!row.sentAt) continue;
      const d = row.sentAt;
      const key = saoPauloDayKey(d);
      sentEvo.set(key, (sentEvo.get(key) ?? 0) + 1);
    }
    const apprEvo = new Map<string, number>();
    for (const row of approvedRows) {
      if (!row.approvedAt) continue;
      const d = row.approvedAt;
      const key = saoPauloDayKey(d);
      apprEvo.set(key, (apprEvo.get(key) ?? 0) + 1);
    }

    const cohortSent = cohortRows.length;
    const approvalRateCohort = budgetApprovalRatePercent(cohortSent, cohortApproved);

    budgetsBlock = {
      sentInPeriod,
      approvedInPeriod,
      rejectedInPeriod,
      pendingInPeriod,
      canceledInPeriod,
      cohortSent,
      cohortApproved,
      approvalRateCohort,
      evolutionSent: fillDailySeries(from, to, sentEvo),
      evolutionApproved: fillDailySeries(from, to, apprEvo),
    };

    overview = {
      ...overview,
      budgetsSent: sentInPeriod,
      budgetApprovalRate: approvalRateCohort,
    };
  }

  if (access.agenda) {
    const profFilter = professionalId ? { professionalId } : {};
    const grouped = await prisma.appointment.groupBy({
      by: ["professionalId", "status"],
      where: {
        companyId,
        deletedAt: null,
        startsAt: { gte: from, lte: to },
        ...profFilter,
      },
      _count: { _all: true },
    });

    const procByProf = proceduresBlock
      ? await prisma.odontogramProcedure.groupBy({
          by: ["professionalId"],
          where: {
            companyId,
            deletedAt: null,
            status: { in: [...PROCEDURE_DONE_STATUS] },
            completedAt: { gte: from, lte: to },
            professionalId: { not: null },
            ...(professionalId ? { professionalId } : {}),
          },
          _count: { professionalId: true },
        })
      : [];

    const procMap = new Map(
      procByProf.map((r) => [r.professionalId ?? "", r._count.professionalId]),
    );

    const rowMap = new Map<
      string,
      { completed: number; noShow: number; canceled: number; name: string }
    >();

    for (const g of grouped) {
      const id = g.professionalId;
      if (!rowMap.has(id)) {
        const prof = professionals.find((p) => p.id === id);
        rowMap.set(id, {
          completed: 0,
          noShow: 0,
          canceled: 0,
          name: prof?.name ?? "Profissional",
        });
      }
      const row = rowMap.get(id);
      if (!row) continue;
      if (g.status === "COMPLETED") row.completed = g._count._all;
      if (g.status === "NO_SHOW") row.noShow = g._count._all;
      if (g.status === "CANCELED") row.canceled = g._count._all;
    }

    teamBlock = {
      rows: Array.from(rowMap.entries())
        .map(([professionalIdKey, row]) => ({
          professionalId: professionalIdKey,
          name: row.name,
          completed: row.completed,
          noShow: row.noShow,
          canceled: row.canceled,
          procedures: procMap.get(professionalIdKey) ?? 0,
        }))
        .sort((a, b) => b.completed - a.completed),
    };
  }

  const comparisons: ReportsComparisonRow[] = [];
  const prev = previousReportsPeriod(from, to);
  const { from: pf, to: pt } = prev;

  if (access.patients && overview.newPatients != null) {
    const previous = await prisma.patient.count({
      where: { companyId, deletedAt: null, createdAt: { gte: pf, lte: pt } },
    });
    comparisons.push({
      id: "newPatients",
      label: "Novos pacientes",
      current: overview.newPatients,
      previous,
      delta: overview.newPatients - previous,
    });
  }
  if (access.patients && overview.attendedPatients != null) {
    const previous = await countDistinctAttended(companyId, pf, pt, professionalId);
    comparisons.push({
      id: "attendedPatients",
      label: "Pacientes atendidos",
      current: overview.attendedPatients,
      previous,
      delta: overview.attendedPatients - previous,
    });
  }
  if (access.agenda && overview.appointmentsTotal != null) {
    const previous = await prisma.appointment.count({
      where: appointmentWhere(companyId, pf, pt, professionalId, input.appointmentStatus),
    });
    comparisons.push({
      id: "appointments",
      label: "Agendamentos",
      current: overview.appointmentsTotal,
      previous,
      delta: overview.appointmentsTotal - previous,
    });
  }
  if (overview.proceduresDone != null) {
    const previous = await prisma.odontogramProcedure.count({
      where: {
        companyId,
        deletedAt: null,
        status: { in: [...PROCEDURE_DONE_STATUS] },
        completedAt: { gte: pf, lte: pt },
        ...(professionalId ? { professionalId } : {}),
      },
    });
    comparisons.push({
      id: "procedures",
      label: "Procedimentos realizados",
      current: overview.proceduresDone,
      previous,
      delta: overview.proceduresDone - previous,
    });
  }

  overview = { ...overview, comparisons };

  return {
    period: {
      from: from.toISOString(),
      to: to.toISOString(),
      preset: period.preset,
      fromDateSp: period.fromDateSp,
      toDateSp: period.toDateSp,
    },
    limitations,
    professionals,
    overview,
    patients: patientsBlock,
    appointments: appointmentsBlock,
    procedures: proceduresBlock,
    treatments: treatmentsBlock,
    budgets: budgetsBlock,
    team: teamBlock,
    inventory: {
      available: false,
      reason: "Cadastro de estoque indisponível nesta versão do sistema.",
    },
  };
}
