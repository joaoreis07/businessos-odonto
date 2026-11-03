import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/shared/lib/prisma";
import { getReportsDashboard } from "@/modules/reports/services/reports.service";
import { buildReportsCsv } from "@/modules/reports/services/reports-export.service";
import {
  attendanceRatePercent,
  budgetApprovalRatePercent,
  retentionRatePercent,
} from "@/modules/reports/utils/reports-metrics";
import { resolveReportsPeriod, zonedDateTimeToUtc } from "@/modules/reports/utils/reports-period";
import {
  isLocalIntegrationDatabase,
  loadProjectEnv,
  requireLocalIntegrationDatabase,
} from "./helpers/load-env";

loadProjectEnv();

describe("Relatórios — fixtures e fórmulas (PostgreSQL local)", () => {
  let companyId = "";
  let otherCompanyId = "";
  let patientId = "";
  let professionalId = "";
  let tag = "";

  beforeAll(async () => {
    if (!isLocalIntegrationDatabase()) {
      throw new Error(
        "Defina DATABASE_URL apontando para localhost:5433 para executar testes de Relatórios.",
      );
    }
    await requireLocalIntegrationDatabase();
    tag = `RPT-${Date.now()}`;

    const admin = await prisma.user.findFirst({
      where: { email: "admin@odonto.demo", deletedAt: null },
      select: {
        memberships: { where: { deletedAt: null }, take: 1, select: { companyId: true } },
      },
    });
    if (!admin?.memberships[0]) throw new Error("Seed admin ausente.");
    companyId = admin.memberships[0].companyId;

    const other = await prisma.company.create({
      data: { name: `${tag} isolation`, settings: { create: {} } },
    });
    otherCompanyId = other.id;

    const professional = await prisma.professional.findFirst({
      where: { companyId, deletedAt: null, active: true },
      select: { id: true },
    });
    if (!professional) throw new Error("Profissional seed ausente.");
    professionalId = professional.id;

    const patient = await prisma.patient.create({
      data: {
        companyId,
        name: `${tag} Paciente Relatório`,
        status: "ACTIVE",
      },
      select: { id: true },
    });
    patientId = patient.id;

    const period = resolveReportsPeriod({ fromDate: "2030-01-01", toDate: "2030-01-31" });
    const mid = zonedDateTimeToUtc({
      year: 2030,
      month: 1,
      day: 10,
      hour: 10,
      minute: 0,
      second: 0,
      ms: 0,
    });

    await prisma.appointment.create({
      data: {
        companyId,
        patientId,
        professionalId,
        status: "COMPLETED",
        startsAt: mid,
        endsAt: new Date(mid.getTime() + 3_600_000),
        title: tag,
      },
    });
    await prisma.appointment.create({
      data: {
        companyId,
        patientId,
        professionalId,
        status: "NO_SHOW",
        startsAt: new Date(mid.getTime() + 86_400_000),
        endsAt: new Date(mid.getTime() + 86_400_000 + 3_600_000),
        title: `${tag}-falta`,
      },
    });
    await prisma.appointment.create({
      data: {
        companyId,
        patientId,
        professionalId,
        status: "CANCELED",
        startsAt: new Date(mid.getTime() + 172_800_000),
        endsAt: new Date(mid.getTime() + 172_800_000 + 3_600_000),
        title: `${tag}-cancel`,
      },
    });

    expect(period.fromDateSp).toBe("2030-01-01");
  });

  afterAll(async () => {
    if (otherCompanyId) {
      await prisma.company.delete({ where: { id: otherCompanyId } }).catch(() => undefined);
    }
  });

  it("fórmulas puras — comparecimento, coorte e retenção", () => {
    expect(attendanceRatePercent(8, 2)).toBe(80);
    expect(attendanceRatePercent(0, 0)).toBeNull();
    expect(budgetApprovalRatePercent(0, 0)).toBeNull();
    expect(budgetApprovalRatePercent(4, 1)).toBe(25);
    expect(retentionRatePercent(0, 5)).toBeNull();
    expect(retentionRatePercent(2, 5)).toBe(40);
  });

  it("isolamento — empresa vazia não herda pacientes da demo", async () => {
    const data = await getReportsDashboard(otherCompanyId, {
      patients: true,
      agenda: true,
      budgets: true,
      treatments: true,
    });
    expect(data.overview.totalPatients).toBe(0);
  });

  it("agendamentos no período fixture — total, faltas e comparecimento", async () => {
    const data = await getReportsDashboard(
      companyId,
      { patients: true, agenda: true, budgets: false, treatments: false },
      { fromDate: "2030-01-01", toDate: "2030-01-31" },
    );
    expect(data.appointments).not.toBeNull();
    const a = data.appointments!;
    expect(a.total).toBeGreaterThanOrEqual(3);
    expect(a.completed).toBeGreaterThanOrEqual(1);
    expect(a.noShow).toBeGreaterThanOrEqual(1);
    expect(a.canceled).toBeGreaterThanOrEqual(1);
    expect(a.attendanceRate).toBe(attendanceRatePercent(a.completed, a.noShow));
    expect(a.heatmapMax).toBeGreaterThanOrEqual(0);
  });

  it("exportação CSV respeita coorte de orçamentos", async () => {
    const data = await getReportsDashboard(
      companyId,
      { patients: true, agenda: true, budgets: true, treatments: true },
      { periodPreset: "90" },
    );
    const csv = buildReportsCsv("budgets", data);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("Enviados no período");
  });
});
