import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  loadProjectEnv,
  isIntegrationDatabaseReachable,
  isLocalIntegrationDatabase,
} from "./helpers/load-env";
import {
  CHART_18_PLAN_TOTAL_REAIS,
  chart18PlanDtoFromFixture,
  createChart18VisualFixture,
  destroyChart18VisualFixture,
  type Chart18VisualFixture,
} from "../visual/helpers/chart-18-visual-fixture";
import { prisma } from "@/shared/lib/prisma";
import { planHasApprovedBudget, planTotalValue } from "@/modules/patients/utils/treatment-plan-chart.utils";
import type { TreatmentPlanDTO } from "@/modules/treatment-plans/dto/treatment-plan.dto";

loadProjectEnv();

const runIntegration = isLocalIntegrationDatabase();
const describeIntegration = runIntegration ? describe : describe.skip;

describeIntegration("Fixture visual tela 18 (Prisma local)", () => {
  let fixture: Chart18VisualFixture | null = null;
  let dbUp = false;

  beforeAll(async () => {
    dbUp = await isIntegrationDatabaseReachable();
    if (!dbUp) return;
    fixture = await createChart18VisualFixture();
  });

  afterAll(async () => {
    if (fixture) {
      await destroyChart18VisualFixture(fixture);
      fixture = null;
    }
  });

  it("cria plano com orçamento aprovado vinculado, total e sem evoluções", async () => {
    if (!dbUp || !fixture) return;

    const plan = await prisma.treatmentPlan.findFirst({
      where: { id: fixture.planId, companyId: fixture.companyId, deletedAt: null },
      include: {
        items: { where: { deletedAt: null } },
        budgets: { where: { deletedAt: null }, select: { status: true } },
        responsibleProfessional: { select: { name: true } },
      },
    });
    expect(plan).toBeTruthy();
    chart18PlanDtoFromFixture(fixture, plan!);

    const evolutions = await prisma.clinicalEvolution.count({
      where: { patientId: fixture.patientId, deletedAt: null },
    });
    expect(evolutions).toBe(0);

    const receivable = await prisma.receivable.count({
      where: { budgetId: fixture.budgetId },
    });
    expect(receivable).toBe(0);

    const dto = {
      id: plan!.id,
      status: plan!.status,
      createdAt: plan!.createdAt.toISOString(),
      items: plan!.items.map((item) => ({
        unitPrice: item.unitPrice?.toString() ?? "0",
        quantity: item.quantity.toString(),
        status: item.status,
      })),
      budgets: plan!.budgets,
    } as unknown as TreatmentPlanDTO;

    expect(planHasApprovedBudget(dto)).toBe(true);
    expect(planTotalValue(dto)).toBe(CHART_18_PLAN_TOTAL_REAIS);
  });
});
