"use client";

import { useMemo, useState } from "react";
import { FilePlus2, Search } from "lucide-react";
import { PageHeader } from "@/shared/components/page-header";
import { StatCard } from "@/shared/components/stat-card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { budgetStatusLabel, budgetStatusTone } from "@/modules/budgets/utils/budget-status";
import { cn } from "@/shared/lib/utils";
import { moneyBrl, type DemoBudgetStatus } from "../data";
import { BudgetFormDialog } from "../dialogs";
import { useDemoStore } from "../store";

const TABS = [
  ["OPEN", "Abertos"],
  ["APPROVED", "Aprovados"],
  ["REJECTED", "Rejeitados"],
  ["ALL", "Todos"],
] as const;

function isOpen(status: DemoBudgetStatus) {
  return status === "DRAFT" || status === "SENT" || status === "PARTIALLY_APPROVED";
}

export function DemoBudgets({ patientId }: { patientId?: string }) {
  const { budgets } = useDemoStore();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>(patientId ? "ALL" : "OPEN");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const source = patientId ? budgets.filter((row) => row.patientId === patientId) : budgets;
  const [openId, setOpenId] = useState<string | null>(() => {
    const first = source.find((row) => (patientId ? true : isOpen(row.status)));
    return first?.id ?? null;
  });
  const awaiting = source.filter((row) => row.status === "SENT").length;
  const approved = source.filter((row) => row.status === "APPROVED" || row.status === "COMPLETED").length;
  const rejected = source.filter((row) => row.status === "REJECTED").length;
  const value = source.reduce((sum, row) => sum + row.value, 0);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return source.filter((row) => {
      if (tab === "OPEN" && !isOpen(row.status)) return false;
      if (tab === "APPROVED" && row.status !== "APPROVED" && row.status !== "COMPLETED") return false;
      if (tab === "REJECTED" && row.status !== "REJECTED") return false;
      if (!q) return true;
      return (
        row.code.toLowerCase().includes(q) ||
        row.patientName.toLowerCase().includes(q) ||
        row.title.toLowerCase().includes(q)
      );
    });
  }, [query, source, tab]);

  return (
    <div className="min-w-0 space-y-4">
      <PageHeader
        title="Orçamentos"
        description="Propostas clínicas com dente, face e procedimento."
        actions={
          <Button type="button" className="min-h-10 sm:min-h-8" onClick={() => setFormOpen(true)}>
            <FilePlus2 className="size-4" />
            Novo orçamento
          </Button>
        }
      />

      <section className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total" value={String(source.length)} hint="Orçamentos da clínica" className="p-3.5" />
        <StatCard label="Aguardando aprovação" value={String(awaiting)} hint="Enviados" tone="warning" className="p-3.5" />
        <StatCard
          label="Aprovados"
          value={String(approved)}
          hint="Inclui parciais e concluídos"
          tone="success"
          className="p-3.5"
        />
        <StatCard label="Rejeitados" value={String(rejected)} hint="Recusados e cancelados" tone="danger" className="p-3.5" />
        <StatCard label="Valor total" value={moneyBrl.format(value)} hint="Soma dos orçamentos" tone="info" className="p-3.5" />
      </section>

      <div className="surface-card flex min-w-0 flex-col gap-2 p-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:pr-4">
        <div className="flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "min-h-10 shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition",
                tab === id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative min-w-0 w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por paciente, número ou título"
            className="h-10 pl-8"
            aria-label="Buscar por paciente, número ou título"
          />
        </div>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="hidden grid-cols-[0.9fr_1.3fr_0.8fr_0.8fr_1fr] gap-3 border-b border-border surface-subtle px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground sm:grid">
          <span>Número</span>
          <span>Paciente</span>
          <span>Data</span>
          <span>Valor</span>
          <span>Status</span>
        </div>
        {rows.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            Nenhum orçamento demonstrativo neste filtro.
          </p>
        ) : null}
        {rows.map((row) => {
          const expanded = openId === row.id;
          return (
            <div key={row.id} className="border-b border-border/60 last:border-0">
              <button
                type="button"
                onClick={() => setOpenId(expanded ? null : row.id)}
                aria-expanded={expanded}
                className="grid w-full grid-cols-1 items-center gap-1 px-4 py-3 text-left sm:grid-cols-[0.9fr_1.3fr_0.8fr_0.8fr_1fr] sm:gap-3"
              >
                <span className="font-mono text-sm text-primary">{row.code}</span>
                <span className="truncate text-sm text-foreground">{row.patientName}</span>
                <span className="text-sm text-muted-foreground">{row.date}</span>
                <span className="text-sm font-medium text-foreground">{moneyBrl.format(row.value)}</span>
                <span className={cn("status-pill w-fit", budgetStatusTone(row.status))}>
                  {budgetStatusLabel(row.status)}
                </span>
              </button>
              {expanded ? (
                <ul className="space-y-2 border-t border-border/60 px-4 py-3">
                  {row.items.map((item) => (
                    <li key={`${row.id}-${item.procedure}`} className="flex min-w-0 items-center gap-3 text-sm">
                      <span className="min-w-0 flex-1 truncate text-foreground">{item.procedure}</span>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">{item.teeth}</span>
                      <span className="shrink-0 font-medium text-foreground">{moneyBrl.format(item.value)}</span>
                    </li>
                  ))}
                  <li className="flex items-center justify-between border-t border-border pt-2 text-sm">
                    <span className="text-muted-foreground">Total</span>
                    <span className="font-semibold text-foreground">{moneyBrl.format(row.value)}</span>
                  </li>
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>

      <BudgetFormDialog open={formOpen} onOpenChange={setFormOpen} patientId={patientId} />
    </div>
  );
}
