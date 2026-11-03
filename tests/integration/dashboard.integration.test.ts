import { beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/shared/lib/prisma";
import { buildDashboardAccess, getOperationalDashboard } from "@/modules/dashboard/services/dashboard.service";
import { resolveDashboardToday } from "@/modules/dashboard/utils/dashboard-period";
import {
  isLocalIntegrationDatabase,
  loadProjectEnv,
  requireLocalIntegrationDatabase,
} from "./helpers/load-env";

loadProjectEnv();

const describeIntegration = isLocalIntegrationDatabase() ? describe : describe.skip;

describeIntegration("Dashboard operacional (PostgreSQL local)", () => {
  let companyId = "";
  let adminRole: "ADMIN" = "ADMIN";

  beforeAll(async () => {
    await requireLocalIntegrationDatabase();
    const admin = await prisma.user.findFirst({
      where: { email: "admin@odonto.demo", deletedAt: null },
      select: {
        name: true,
        memberships: {
          where: { deletedAt: null },
          take: 1,
          select: { companyId: true, role: true },
        },
      },
    });
    if (!admin?.memberships[0]) throw new Error("Seed admin ausente.");
    companyId = admin.memberships[0].companyId;
    adminRole = admin.memberships[0].role as "ADMIN";
  });

  it("carrega painel com blocos principais para administrador", async () => {
    const access = buildDashboardAccess(adminRole, {
      agenda: true,
      patients: true,
      finance: true,
    });
    const data = await getOperationalDashboard(companyId, access, {
      clinicName: "Demo",
      userDisplayName: "Admin",
      role: adminRole,
      flags: { agenda: true, patients: true, finance: true },
    });
    expect(data.agendaToday).not.toBeNull();
    expect(data.finance).not.toBeNull();
    expect(data.patients).not.toBeNull();
    expect(data.intelligence).not.toBeNull();
    expect(data.quickActions.length).toBeGreaterThan(0);
  });

  it("colaborador não recebe bloco financeiro", async () => {
    const access = buildDashboardAccess("EMPLOYEE", {
      agenda: true,
      patients: true,
      finance: true,
    });
    const data = await getOperationalDashboard(companyId, access, {
      clinicName: "Demo",
      userDisplayName: "Colab",
      role: "EMPLOYEE",
      flags: { agenda: true, patients: true, finance: true },
    });
    expect(data.finance).toBeNull();
    expect(data.agendaToday).not.toBeNull();
  });

  it("usa intervalo civil de hoje em America/Sao_Paulo", () => {
    const period = resolveDashboardToday(new Date("2026-11-02T15:00:00.000Z"));
    expect(period.fromDateSp).toBe(period.toDateSp);
    expect(period.from.getTime()).toBeLessThan(period.to.getTime());
  });
});
