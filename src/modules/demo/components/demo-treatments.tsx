"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/shared/components/page-header";
import { SectionCard } from "@/shared/components/section-card";
import { StatCard } from "@/shared/components/stat-card";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { type DemoTreatmentItemStatus } from "../data";
import { BudgetFormDialog, TreatmentFormDialog } from "../dialogs";
import { useDemoStore } from "../store";

function itemStatusLabel(status: DemoTreatmentItemStatus) {
  return {
    PLANNED: "Pendente",
    SCHEDULED: "Agendado",
    IN_PROGRESS: "Em andamento",
    COMPLETED: "Realizado",
  }[status];
}

function itemStatusPill(status: DemoTreatmentItemStatus) {
  if (status === "COMPLETED") return "status-success";
  if (status === "IN_PROGRESS" || status === "SCHEDULED") return "status-info";
  return "status-warning";
}

export function DemoTreatments({ patientId }: { patientId?: string }) {
  const { treatments } = useDemoStore();
  const [planOpen, setPlanOpen] = useState(false);
  const [budgetPlanId, setBudgetPlanId] = useState<string | null>(null);
  const plans = patientId ? treatments.filter((plan) => plan.patientId === patientId) : treatments;
  const items = plans.flatMap((plan) => plan.items);
  const pending = items.filter((item) => item.status === "PLANNED").length;
  const progress = items.filter((item) => item.status === "IN_PROGRESS").length;
  const done = items.filter((item) => item.status === "COMPLETED").length;
  const budgetPlan = plans.find((plan) => plan.id === budgetPlanId);

  return (
    <div className="min-w-0 space-y-4">
      <PageHeader
        title="Tratamentos"
        description="Planos clínicos, dentes, faces e progresso."
        actions={
          <Button type="button" className="min-h-10 sm:min-h-8" onClick={() => setPlanOpen(true)}>
            <Plus className="size-4" />
            Novo plano
          </Button>
        }
      />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total" value={String(items.length).padStart(2, "0")} size="compact" />
        <StatCard label="Pendentes" value={String(pending).padStart(2, "0")} tone="warning" size="compact" />
        <StatCard label="Em andamento" value={String(progress).padStart(2, "0")} tone="info" size="compact" />
        <StatCard label="Realizados" value={String(done).padStart(2, "0")} tone="success" size="compact" />
      </section>

      {plans.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum plano neste paciente. Crie um para testar o fluxo.</p>
      ) : null}

      {plans.map((plan) => (
        <SectionCard
          key={plan.id}
          title={plan.name}
          description={`${plan.patientName} · ${plan.professionalName}`}
          action={<span className={cn("status-pill", "status-info")}>Em andamento</span>}
        >
          <div className="flex items-center gap-3">
            <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${Math.round((plan.done / plan.total) * 100)}%` }}
              />
            </span>
            <span className="shrink-0 font-mono text-xs text-muted-foreground">
              {plan.done}/{plan.total} · {Math.round((plan.done / plan.total) * 100)}%
            </span>
          </div>
          <ul className="mt-4 space-y-2 border-t border-border pt-4">
            {plan.items.map((item) => (
              <li key={`${plan.id}-${item.procedure}`} className="flex min-w-0 items-center gap-3">
                <span className="min-w-0 flex-1 truncate text-sm text-foreground">{item.procedure}</span>
                <span className="shrink-0 font-mono text-xs text-muted-foreground">{item.teeth}</span>
                <span className={cn("status-pill shrink-0", itemStatusPill(item.status))}>
                  {itemStatusLabel(item.status)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10 sm:min-h-8"
              onClick={() => setBudgetPlanId(plan.id)}
            >
              Criar orçamento
            </Button>
          </div>
        </SectionCard>
      ))}

      <TreatmentFormDialog open={planOpen} onOpenChange={setPlanOpen} patientId={patientId} />
      <BudgetFormDialog
        open={budgetPlanId !== null}
        onOpenChange={(open) => {
          if (!open) setBudgetPlanId(null);
        }}
        patientId={budgetPlan?.patientId}
        title={budgetPlan?.name}
        procedure={budgetPlan?.items[0]?.procedure}
        teeth={budgetPlan?.items[0]?.teeth}
      />
    </div>
  );
}
