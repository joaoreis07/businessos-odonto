"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, Search, Wallet } from "lucide-react";
import { StatCard } from "@/shared/components/stat-card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { financeStatusLabel, financeStatusTone, paymentMethodLabel } from "@/modules/finance/utils/finance-status";
import { cn } from "@/shared/lib/utils";
import { NivoraMainContent } from "@/modules/app-shell/components/nivora-main-content";
import { moneyBrl } from "../data";
import { useDemoStore } from "../store";

const TABS = [
  ["ALL", "Todos"],
  ["OPEN", "Em aberto"],
  ["PAID", "Pagos"],
  ["OVERDUE", "Atrasados"],
] as const;

export function DemoFinance({ patientId }: { patientId?: string }) {
  const { finance, installments, receiveInstallment } = useDemoStore();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("ALL");
  const [query, setQuery] = useState("");

  const source = patientId
    ? installments.filter((row) => row.patientId === patientId)
    : installments;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return source.filter((row) => {
      if (tab === "OPEN" && row.status !== "OPEN") return false;
      if (tab === "PAID" && row.status !== "PAID") return false;
      if (tab === "OVERDUE" && row.status !== "OVERDUE") return false;
      if (!q) return true;
      return (
        row.patientName.toLowerCase().includes(q) ||
        row.description.toLowerCase().includes(q)
      );
    });
  }, [query, source, tab]);

  return (
    <NivoraMainContent className="min-w-0">
      <header className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-[-0.03em] text-foreground sm:text-[1.625rem]">
            Financeiro
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Recebíveis, parcelas e saldo da clínica.
          </p>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total"
          value={moneyBrl.format(finance.total)}
          hint="Contratado"
          icon={Wallet}
          tone="primary"
          size="compact"
          className="p-3.5"
        />
        <StatCard
          label="Recebido"
          value={moneyBrl.format(finance.received)}
          icon={CheckCircle2}
          tone="success"
          size="compact"
          className="p-3.5"
        />
        <StatCard
          label="Em aberto"
          value={moneyBrl.format(finance.open)}
          icon={Clock}
          tone="warning"
          size="compact"
          className="p-3.5"
        />
        <StatCard
          label="Atrasado"
          value={moneyBrl.format(finance.overdue)}
          icon={AlertCircle}
          tone="danger"
          size="compact"
          className="p-3.5"
        />
      </section>

      <div className="surface-card flex min-w-0 flex-col gap-2 p-1.5 sm:pr-3">
        <div className="flex min-w-0 flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
          <div className="relative min-w-0 w-full lg:min-w-[220px] lg:flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Paciente, lançamento ou orçamento"
              className="h-10 pl-8 lg:h-9"
              aria-label="Paciente, lançamento ou orçamento"
            />
          </div>
          <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  "min-h-10 shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition lg:min-h-8",
                  tab === id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="hidden grid-cols-[1.2fr_1.4fr_0.5fr_0.9fr_0.8fr_0.7fr_0.8fr] gap-2 border-b border-border surface-subtle px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground lg:grid">
          <span>Paciente</span>
          <span>Descrição</span>
          <span>Parcela</span>
          <span>Vencimento</span>
          <span>Valor</span>
          <span>Forma</span>
          <span>Status</span>
        </div>
        {rows.map((row) => (
          <div
            key={row.id}
            className="grid grid-cols-1 gap-1 border-b border-border/60 px-4 py-3 last:border-0 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.4fr_0.5fr_0.9fr_0.8fr_0.7fr_0.8fr] lg:items-center lg:gap-2"
          >
            <span className="truncate text-sm text-foreground">{row.patientName}</span>
            <span className="truncate text-sm text-muted-foreground">{row.description}</span>
            <span className="font-mono text-sm text-muted-foreground">{row.part}</span>
            <span className="text-sm text-muted-foreground">{row.due}</span>
            <span className="text-sm font-medium text-foreground">{moneyBrl.format(row.value)}</span>
            <span className="text-sm text-muted-foreground">{paymentMethodLabel(row.method)}</span>
            <span className="flex items-center justify-between gap-2 lg:block">
              <span className={cn("status-pill", financeStatusTone(row.status))}>
                {financeStatusLabel(row.status)}
              </span>
              {row.status !== "PAID" ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="min-h-10 lg:mt-1 lg:min-h-8"
                  onClick={() => receiveInstallment(row.id)}
                >
                  Receber
                </Button>
              ) : null}
            </span>
          </div>
        ))}
        <div className="flex items-center justify-between gap-2 border-t border-border surface-subtle px-4 py-3">
          <span className="text-sm text-muted-foreground">Saldo em aberto</span>
          <span className="text-sm font-semibold text-foreground">{moneyBrl.format(finance.open)}</span>
        </div>
      </div>
    </NivoraMainContent>
  );
}
