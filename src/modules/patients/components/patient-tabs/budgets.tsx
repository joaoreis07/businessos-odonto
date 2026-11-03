"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import {
  ExternalLink,
  FilePlus2,
  FolderKanban,
  MoreHorizontal,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { getBudgetEditorDataAction, listBudgetsAction } from "@/modules/budgets/actions/budget.actions";
import type { BudgetDTO } from "@/modules/budgets/dto/budget.dto";
import {
  budgetProfessionalName,
  budgetStatusLabel,
  formatBudgetDate,
  moneyBrl,
} from "@/modules/budgets/utils/budget-status";
import { chartInitials } from "../../utils/patient-chart";
import type { PatientClientDTO } from "../../dto/patient.dto";
import { PatientBudgetEditorOverlay } from "../patient-budget-editor-overlay";

function statusChipClass(status: BudgetDTO["status"]) {
  if (status === "APPROVED" || status === "COMPLETED") {
    return "bg-[#e8f5e9] text-[#137a3a] font-bold";
  }
  if (status === "SENT" || status === "PARTIALLY_APPROVED") {
    return "bg-[#fff8e1] text-[#8a6d00] font-bold";
  }
  if (status === "REJECTED" || status === "CANCELED") {
    return "bg-[#fdecea] text-[#c62828] font-bold";
  }
  return "bg-muted text-muted-foreground font-bold";
}

function treatmentLabel(budget: BudgetDTO) {
  const raw = budget.title.trim() || "Outros";
  return `· ${raw.toUpperCase()}`;
}

export function PatientBudgetsTab({
  patient,
  canManage,
  canApprove = false,
}: {
  patient: PatientClientDTO;
  canManage: boolean;
  canApprove?: boolean;
  canManageFinance?: boolean;
}) {
  const [budgets, setBudgets] = useState<BudgetDTO[]>([]);
  const [professionals, setProfessionals] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetDTO | null>(null);
  const [, start] = useTransition();

  const load = useCallback(async () => {
    const [list, editor] = await Promise.all([
      listBudgetsAction({ patientId: patient.id }),
      getBudgetEditorDataAction(),
    ]);
    if (list.success) setBudgets(list.data);
    if (editor.success) setProfessionals(editor.data.professionals);
    setLoading(false);
  }, [patient.id]);

  useEffect(() => {
    void load();
  }, [load]);

  function openNew() {
    if (!canManage) return;
    setEditingBudget(null);
    setEditorOpen(true);
  }

  function openBudget(budget: BudgetDTO) {
    setEditingBudget(budget);
    setEditorOpen(true);
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Carregando orçamentos…</p>;
  }

  return (
    <div className="mx-auto min-w-0 max-w-[1600px] space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-[28px] font-bold tracking-[-0.03em] text-foreground">Orçamentos</h2>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="gap-2 font-bold"
            onClick={() => toast.message("As oportunidades são agrupadas por tratamento nesta lista.")}
          >
            <FolderKanban className="size-4" aria-hidden />
            Agrupar Oportunidades
          </Button>
          {canManage ? (
            <Button type="button" className="gap-2 font-bold" onClick={openNew}>
              <FilePlus2 className="size-4" aria-hidden />
              Novo Orçamento
            </Button>
          ) : null}
        </div>
      </div>

      {budgets.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-[var(--card-border-warm)] bg-white px-6 py-10 text-center text-sm text-muted-foreground">
          Nenhum orçamento registrado para este paciente.
        </div>
      ) : (
        <div className="overflow-hidden rounded-[14px] border border-[var(--card-border-warm)] bg-white shadow-[0_1px_0_rgba(0,0,0,0.04)]">
          <div className="hidden min-w-0 overflow-x-auto md:block">
            <table className="w-full min-w-[960px] text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-[15px] font-bold uppercase tracking-wide text-foreground">
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Tratamento</th>
                  <th className="px-4 py-3">Responsável</th>
                  <th className="px-4 py-3">Contrato</th>
                  <th className="px-4 py-3 text-right">Valor</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {budgets.map((budget) => {
                  const proName = budgetProfessionalName(budget, professionals);
                  return (
                    <tr
                      key={budget.id}
                      className="min-h-[90px] border-b border-[var(--border)] last:border-0 hover:bg-[#fafafa]"
                    >
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-md px-3 py-1 text-sm ${statusChipClass(budget.status)}`}
                        >
                          {budgetStatusLabel(budget.status)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                        {formatBudgetDate(budget.createdAt)}
                      </td>
                      <td className="max-w-[220px] px-4 py-4 italic text-foreground">{treatmentLabel(budget)}</td>
                      <td className="px-4 py-4">
                        <span className="inline-flex size-9 items-center justify-center rounded-full bg-[var(--primary-tint)] text-sm font-bold text-primary">
                          {chartInitials(proName)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className="inline-flex size-9 items-center justify-center rounded-full bg-[#fce4ec] text-destructive"
                          title="Sem contrato vinculado"
                          aria-hidden
                        >
                          <span className="text-lg leading-none">📄</span>
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right text-[22px] font-bold text-[#137a3a]">
                        {moneyBrl.format(Number(budget.total))}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="size-10"
                            aria-label="Abrir orçamento"
                            onClick={() => openBudget(budget)}
                          >
                            <ExternalLink className="size-4" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button type="button" variant="ghost" size="icon" className="size-10" aria-label="Mais ações">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => openBudget(budget)}>
                                <Search className="size-3.5" />
                                Visualizar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <ul className="divide-y divide-border md:hidden">
            {budgets.map((budget) => (
              <li key={budget.id} className="px-4 py-4">
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-md px-2 py-0.5 text-xs ${statusChipClass(budget.status)}`}>
                    {budgetStatusLabel(budget.status)}
                  </span>
                  <span className="font-bold text-[#137a3a]">{moneyBrl.format(Number(budget.total))}</span>
                </div>
                <p className="mt-1 italic text-foreground">{treatmentLabel(budget)}</p>
                <p className="text-xs text-muted-foreground">{formatBudgetDate(budget.createdAt)}</p>
                <Button type="button" size="sm" className="mt-3" onClick={() => openBudget(budget)}>
                  Abrir
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <PatientBudgetEditorOverlay
        patientId={patient.id}
        initialBudget={editingBudget}
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSaved={() => {
          start(async () => {
            await load();
          });
        }}
        canManage={canManage}
        canApprove={canApprove}
      />
    </div>
  );
}
