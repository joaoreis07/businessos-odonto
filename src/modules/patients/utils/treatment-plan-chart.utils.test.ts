import { describe, expect, it } from "vitest";
import {
  filterApprovedPlansForAccordion,
  filterEvolutionsByProcedureList,
  planHasApprovedBudget,
  planStatusChartLabel,
  planTotalValue,
} from "./treatment-plan-chart.utils";
import type { TreatmentPlanDTO } from "@/modules/treatment-plans/dto/treatment-plan.dto";
import type { ClinicalEvolutionDTO } from "@/modules/clinical-records/dto/clinical-record.dto";

function basePlan(overrides: Partial<TreatmentPlanDTO> = {}): TreatmentPlanDTO {
  return {
    id: "p1",
    code: "PLN-1",
    title: "Plano",
    notes: null,
    status: "ACTIVE",
    patient: { id: "pat", name: "Teste", preferredName: null },
    responsibleProfessional: { id: "pro", name: "Dr. A" },
    summary: {
      total: 1,
      planned: 1,
      inProgress: 0,
      completed: 0,
      cancelled: 0,
      progressPercent: 0,
    },
    items: [
      {
        id: "i1",
        procedureId: null,
        odontogramProcedureId: null,
        professionalId: null,
        professionalName: null,
        appointmentId: null,
        budgetItemId: null,
        budgetId: null,
        code: "X",
        title: "Item",
        teeth: [],
        quantity: "1",
        unitPrice: "100.00",
        status: "PLANNED",
        sortOrder: 0,
        notes: null,
        scheduledAt: null,
        startedAt: null,
        completedAt: null,
        canceledAt: null,
      },
    ],
    budgets: [],
    updatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("planHasApprovedBudget", () => {
  it("inclui plano com orçamento aprovado", () => {
    const plan = basePlan({
      budgets: [{ id: "b1", code: "O1", title: "Orç", status: "APPROVED" }],
    });
    expect(planHasApprovedBudget(plan)).toBe(true);
    expect(filterApprovedPlansForAccordion([plan])).toHaveLength(1);
  });

  it("exclui plano só com rascunho", () => {
    const plan = basePlan({
      budgets: [{ id: "b1", code: "O1", title: "Orç", status: "DRAFT" }],
    });
    expect(planHasApprovedBudget(plan)).toBe(false);
  });
});

describe("planTotalValue", () => {
  it("soma itens não cancelados", () => {
    expect(planTotalValue(basePlan())).toBe(100);
  });
});

describe("planStatusChartLabel", () => {
  it("ACTIVE mapeia para Em aberto (referência visual)", () => {
    expect(planStatusChartLabel("ACTIVE")).toBe("Em aberto");
  });
});

describe("filterEvolutionsByProcedureList", () => {
  const evo = (partial: Partial<ClinicalEvolutionDTO>): ClinicalEvolutionDTO => ({
    id: "e1",
    patientId: "p",
    title: "T",
    description: "D",
    notes: null,
    occurredAt: new Date().toISOString(),
    teeth: [],
    professional: null,
    appointment: null,
    treatmentPlanItem: null,
    procedure: null,
    authorName: null,
    updatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    ...partial,
  });

  it("executed filtra por procedimento ou item de plano", () => {
    const rows = [
      evo({ id: "1", procedure: { id: "pr", name: "Rest", code: "R" } }),
      evo({ id: "2" }),
    ];
    expect(filterEvolutionsByProcedureList(rows, "executed")).toHaveLength(1);
  });
});
