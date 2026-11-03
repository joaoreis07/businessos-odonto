import type { ReportsDashboardDTO } from "../dto/reports.dto";
import { csvWithBom } from "../utils/reports-metrics";

export function buildReportsCsv(category: string, data: ReportsDashboardDTO): string {
  const periodLabel = `${data.period.from.slice(0, 10)} — ${data.period.to.slice(0, 10)}`;

  if (category === "team" && data.team) {
    return csvWithBom([
      ["Relatório", "Equipe", periodLabel],
      ["Profissional", "Concluídos", "Faltas", "Cancelamentos", "Procedimentos"],
      ...data.team.rows.map((r) => [
        r.name,
        r.completed,
        r.noShow,
        r.canceled,
        r.procedures,
      ]),
    ]);
  }

  if (category === "procedures" && data.procedures) {
    return csvWithBom([
      ["Relatório", "Procedimentos", periodLabel],
      ["Procedimento", "Quantidade"],
      ...data.procedures.top.map((r) => [r.name, r.count]),
    ]);
  }

  if (category === "appointments" && data.appointments) {
    return csvWithBom([
      ["Relatório", "Agendamentos", periodLabel],
      ["Status", "Quantidade"],
      ...data.appointments.statusDistribution.map((r) => [r.label, r.count]),
    ]);
  }

  if (category === "patients" && data.patients) {
    return csvWithBom([
      ["Relatório", "Pacientes", periodLabel],
      ["Situação", "Quantidade"],
      ...data.patients.statusDistribution.map((r) => [r.label, r.count]),
      [],
      ["Indicador", "Valor"],
      ["Novos atendidos (único)", data.patients.newAttended ?? ""],
      ["Recorrentes", data.patients.returningAttended ?? ""],
    ]);
  }

  if (category === "budgets" && data.budgets) {
    return csvWithBom([
      ["Relatório", "Orçamentos", periodLabel],
      ["Indicador", "Valor"],
      ["Enviados no período", data.budgets.sentInPeriod],
      ["Aprovados no período", data.budgets.approvedInPeriod],
      ["Recusados no período", data.budgets.rejectedInPeriod],
      ["Pendentes (enviados no período)", data.budgets.pendingInPeriod],
      ["Taxa de aprovação (cohorte enviada)", data.budgets.approvalRateCohort ?? ""],
    ]);
  }

  if (category === "treatments" && data.treatments) {
    return csvWithBom([
      ["Relatório", "Tratamentos", periodLabel],
      ["Indicador", "Valor"],
      ["Em andamento", data.treatments.active],
      ["Concluídos (carteira)", data.treatments.completedPortfolio],
      ["Iniciados no período", data.treatments.startedInPeriod],
      ["Concluídos no período", data.treatments.completedInPeriod],
      ["Etapas pendentes", data.treatments.pendingItems],
    ]);
  }

  return csvWithBom([
    ["Relatório", "Visão geral", periodLabel],
    ["Indicador", "Valor"],
    ["Pacientes cadastrados", data.overview.totalPatients ?? ""],
    ["Novos pacientes", data.overview.newPatients ?? ""],
    ["Atendidos (únicos)", data.overview.attendedPatients ?? ""],
    ["Agendamentos", data.overview.appointmentsTotal ?? ""],
    ["Concluídos", data.overview.appointmentsCompleted ?? ""],
    ["Comparecimento %", data.overview.attendanceRate ?? ""],
    ["Procedimentos realizados", data.overview.proceduresDone ?? ""],
    ["Orçamentos enviados", data.overview.budgetsSent ?? ""],
    ["Aprovação orçamentos %", data.overview.budgetApprovalRate ?? ""],
  ]);
}
