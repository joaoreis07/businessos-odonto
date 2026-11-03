export type ReportsCategory =
  | "overview"
  | "patients"
  | "appointments"
  | "procedures"
  | "treatments"
  | "budgets"
  | "team"
  | "inventory";

export const REPORTS_CATEGORY_LABELS: Record<ReportsCategory, string> = {
  overview: "Visão geral",
  patients: "Pacientes",
  appointments: "Agendamentos",
  procedures: "Procedimentos",
  treatments: "Tratamentos",
  budgets: "Orçamentos",
  team: "Equipe",
  inventory: "Estoque",
};

export type ReportsProfessionalOption = { id: string; name: string };

export type ReportsSeriesPoint = { date: string; label: string; value: number };

export type ReportsStatusSlice = { status: string; label: string; count: number };

export type ReportsHeatmapCell = { dayOfWeek: number; hour: number; count: number };

export type ReportsNamedCount = { name: string; count: number };

export type ReportsProfessionalRow = {
  professionalId: string;
  name: string;
  completed: number;
  noShow: number;
  canceled: number;
  procedures: number;
};

export type ReportsLimitation = { code: string; message: string };

export type ReportsComparisonRow = {
  id: string;
  label: string;
  current: number;
  previous: number;
  delta: number;
};

export type ReportsDashboardDTO = {
  period: { from: string; to: string; preset: string; fromDateSp: string; toDateSp: string };
  limitations: ReportsLimitation[];
  professionals: ReportsProfessionalOption[];
  overview: {
    totalPatients: number | null;
    newPatients: number | null;
    attendedPatients: number | null;
    returningPatients: number | null;
    appointmentsTotal: number | null;
    appointmentsCompleted: number | null;
    attendanceRate: number | null;
    proceduresDone: number | null;
    budgetsSent: number | null;
    budgetApprovalRate: number | null;
    treatmentsActive: number | null;
    comparisons: ReportsComparisonRow[];
  };
  patients: {
    statusDistribution: ReportsStatusSlice[];
    registrationsSeries: ReportsSeriesPoint[];
    attendedSeries: ReportsSeriesPoint[];
    newAttended: number | null;
    returningAttended: number | null;
    retentionRate: number | null;
  } | null;
  appointments: {
    total: number;
    completed: number;
    confirmed: number;
    noShow: number;
    canceled: number;
    attendanceRate: number | null;
    statusDistribution: ReportsStatusSlice[];
    evolutionSeries: ReportsSeriesPoint[];
    weekdaySeries: ReportsNamedCount[];
    heatmap: ReportsHeatmapCell[];
    heatmapMax: number;
  } | null;
  procedures: {
    total: number;
    top: ReportsNamedCount[];
    byCategory: ReportsNamedCount[];
    evolutionSeries: ReportsSeriesPoint[];
    monthlySeries: ReportsSeriesPoint[];
    byProfessional: ReportsNamedCount[];
  } | null;
  treatments: {
    active: number;
    completedPortfolio: number;
    cancelled: number;
    startedInPeriod: number;
    completedInPeriod: number;
    pendingItems: number;
  } | null;
  budgets: {
    sentInPeriod: number;
    approvedInPeriod: number;
    rejectedInPeriod: number;
    pendingInPeriod: number;
    canceledInPeriod: number;
    cohortSent: number;
    cohortApproved: number;
    approvalRateCohort: number | null;
    evolutionSent: ReportsSeriesPoint[];
    evolutionApproved: ReportsSeriesPoint[];
  } | null;
  team: {
    rows: ReportsProfessionalRow[];
  } | null;
  inventory: { available: false; reason: string };
};
