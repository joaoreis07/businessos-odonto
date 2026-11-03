import { beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/shared/lib/prisma";
import { getReportsDashboard } from "@/modules/reports/services/reports.service";
import {
  isLocalIntegrationDatabase,
  loadProjectEnv,
  requireLocalIntegrationDatabase,
} from "./helpers/load-env";

loadProjectEnv();

describe("Relatórios operacionais (PostgreSQL local)", () => {
  let companyId = "";

  beforeAll(async () => {
    if (!isLocalIntegrationDatabase()) {
      throw new Error(
        "DATABASE_URL deve apontar para PostgreSQL local (localhost) para testes de Relatórios.",
      );
    }
    await requireLocalIntegrationDatabase();
    const admin = await prisma.user.findFirst({
      where: { email: "admin@odonto.demo", deletedAt: null },
      select: {
        memberships: { where: { deletedAt: null }, take: 1, select: { companyId: true } },
      },
    });
    if (!admin?.memberships[0]) throw new Error("Seed admin ausente.");
    companyId = admin.memberships[0].companyId;
  });

  it("dashboard retorna estrutura e KPIs numéricos coerentes", async () => {
    const data = await getReportsDashboard(
      companyId,
      { patients: true, agenda: true, budgets: true, treatments: true },
      { periodPreset: "90" },
    );

    expect(data.period.fromDateSp).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(data.inventory.available).toBe(false);
    const patientCount = await prisma.patient.count({
      where: { companyId, deletedAt: null },
    });
    expect(data.overview.totalPatients).toBe(patientCount);
    expect(Array.isArray(data.overview.comparisons)).toBe(true);
    if (data.appointments) {
      expect(data.appointments.total).toBeGreaterThanOrEqual(data.appointments.completed);
      const rate = data.appointments.attendanceRate;
      if (rate != null) {
        expect(rate).toBeGreaterThanOrEqual(0);
        expect(rate).toBeLessThanOrEqual(100);
      }
    }
    if (data.budgets && data.budgets.cohortSent > 0) {
      expect(data.budgets.cohortApproved).toBeLessThanOrEqual(data.budgets.cohortSent);
    }
    if (data.procedures) {
      expect(data.procedures.monthlySeries.length).toBeGreaterThan(0);
    }
  });

});
