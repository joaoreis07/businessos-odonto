import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import {
  collectIntelligenceOpportunities,
  listIntelligenceOpportunities,
} from "@/modules/intelligence/services/intelligence.service";
import {
  createIntelligenceCategoryFixture,
  destroyIntelligenceCategoryFixture,
  type IntelligenceCategoryFixture,
} from "./helpers/intelligence-category-fixture";
import {
  isLocalIntegrationDatabase,
  loadProjectEnv,
  requireLocalIntegrationDatabase,
} from "./helpers/load-env";

loadProjectEnv();

const describeIntegration = isLocalIntegrationDatabase() ? describe : describe.skip;

const fullAccess = {
  canViewPatients: true,
  canViewAgenda: true,
  canViewBudgets: true,
  canViewFinance: true,
  canReceiveFinance: true,
  canManageAgenda: true,
  canManagePatients: true,
};

const employeeAccess = {
  canViewPatients: true,
  canViewAgenda: true,
  canViewBudgets: true,
  canViewFinance: false,
  canReceiveFinance: false,
  canManageAgenda: false,
  canManagePatients: false,
};

describeIntegration("Central — regras por categoria (PostgreSQL local)", () => {
  let fixture: IntelligenceCategoryFixture;

  beforeAll(async () => {
    await requireLocalIntegrationDatabase();
    fixture = await createIntelligenceCategoryFixture(`VIT-INT-${Date.now()}`);
  });

  afterAll(async () => {
    if (fixture) await destroyIntelligenceCategoryFixture(fixture);
  });

  async function opportunities() {
    return collectIntelligenceOpportunities({
      companyId: fixture.companyId,
      recallDays: 90,
      access: fullAccess,
    });
  }

  it("LONG_ABSENCE — só visita COMPLETED e intervalo recall", async () => {
    const rows = await opportunities();
    const hit = rows.find(
      (row) =>
        row.category === "LONG_ABSENCE" && row.patientName.includes("LongAbsence"),
    );
    expect(hit).toBeDefined();
    expect(hit!.dataSource).toBe("Appointment (COMPLETED)");
    expect(hit!.reason).toContain("Não indica procedimento clínico");
    expect(hit!.dedupeKey).toMatch(/^long_absence:/);
  });

  it("BUDGET_NO_RESPONSE — status SENT com sentAt", async () => {
    const rows = await opportunities();
    const hit = rows.find(
      (row) =>
        row.category === "BUDGET_NO_RESPONSE" &&
        row.entityId === fixture.budgetId,
    );
    expect(hit).toBeDefined();
    expect(hit!.dataSource).toContain("SENT");
  });

  it("COMMERCIAL_OPPORTUNITY — não inclui orçamento aprovado sem recebível", async () => {
    const rows = await opportunities();
    expect(rows.some((row) => row.dedupeKey.startsWith("commercial_budget:"))).toBe(
      false,
    );
    const hit = rows.find(
      (row) =>
        row.category === "COMMERCIAL_OPPORTUNITY" &&
        row.patientName.includes("Commercial"),
    );
    expect(hit).toBeDefined();
    expect(hit!.dedupeKey).toMatch(/^commercial_plan_item:/);
  });

  it("NO_NEXT_APPOINTMENT — plano ativo sem consulta futura", async () => {
    const rows = await opportunities();
    const hit = rows.find(
      (row) =>
        row.category === "NO_NEXT_APPOINTMENT" &&
        row.entityId === fixture.planId,
    );
    expect(hit).toBeDefined();
    expect(hit!.reason).toContain("sem consulta futura");
  });

  it("MISSED_OR_CANCELED — falta recente sem remarcação", async () => {
    const rows = await opportunities();
    const hit = rows.find(
      (row) =>
        row.category === "MISSED_OR_CANCELED" &&
        row.entityId === fixture.appointmentMissedId,
    );
    expect(hit).toBeDefined();
  });

  it("FINANCE_OVERDUE — parcela vencida real", async () => {
    const rows = await opportunities();
    const hit = rows.find(
      (row) =>
        row.category === "FINANCE_OVERDUE" &&
        row.entityId === fixture.installmentId,
    );
    expect(hit).toBeDefined();
    expect(hit!.dataSource).toBe("Installment");
  });

  it("NEEDS_CONTACT — ReturnAlert aberto", async () => {
    const rows = await opportunities();
    const hit = rows.find(
      (row) =>
        row.category === "NEEDS_CONTACT" &&
        row.entityId === fixture.returnAlertId,
    );
    expect(hit).toBeDefined();
    expect(hit!.dataSource).toBe("ReturnAlert");
  });

  it("dedupeKey único em uma coleta", async () => {
    const rows = await opportunities();
    const keys = rows.map((row) => row.dedupeKey);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("permisões — sem agenda:manage não inclui ação COMPLETE_RETURN", async () => {
    const rows = await collectIntelligenceOpportunities({
      companyId: fixture.companyId,
      recallDays: 90,
      access: { ...fullAccess, canManageAgenda: false },
    });
    const contacts = rows.filter((row) => row.category === "NEEDS_CONTACT");
    if (contacts.length === 0) return;
    for (const row of contacts) {
      expect(row.actions.some((action) => action.kind === "COMPLETE_RETURN")).toBe(false);
    }
  });

  it("permisões — EMPLOYEE não vê financeiro nos KPIs", async () => {
    const admin = await listIntelligenceOpportunities({
      companyId: fixture.companyId,
      access: fullAccess,
      page: 1,
      pageSize: 200,
    });
    const employee = await listIntelligenceOpportunities({
      companyId: fixture.companyId,
      access: employeeAccess,
      page: 1,
      pageSize: 200,
    });
    expect(employee.countsByCategory.FINANCE_OVERDUE).toBe(0);
    expect(employee.items.some((row) => row.category === "FINANCE_OVERDUE")).toBe(false);
    if (admin.countsByCategory.FINANCE_OVERDUE > 0) {
      expect(employee.countsByCategory.FINANCE_OVERDUE).toBeLessThan(
        admin.countsByCategory.FINANCE_OVERDUE,
      );
    }
  });
});
