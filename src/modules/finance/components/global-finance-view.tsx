"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Wallet,
} from "lucide-react";
import { NivoraMainContent } from "@/modules/app-shell/components/nivora-main-content";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { StatCard } from "@/shared/components/stat-card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { getGlobalFinanceDashboardAction } from "../actions/finance.actions";
import type { getGlobalFinanceDashboard } from "../services/global-finance.service";
import {
  financeStatusLabel,
  financeStatusTone,
  formatFinanceDate,
  moneyBrl,
} from "../utils/finance-status";
import { GlobalFinanceCharts } from "./global-finance-charts";
import { GlobalFinanceMovementDialog } from "./global-finance-movement-dialog";
import { GlobalFinancePayableDetailSheet } from "./global-finance-payable-detail-sheet";

type DashboardData = Awaited<ReturnType<typeof getGlobalFinanceDashboard>>;
type PeriodPreset = "MONTH" | "30" | "90" | "180";

export function GlobalFinanceView({
  canReceive,
  canManage,
}: {
  canReceive: boolean;
  canManage: boolean;
}) {
  const [data, setData] = useState<DashboardData>();
  const [error, setError] = useState<string>();
  const [periodPreset, setPeriodPreset] = useState<PeriodPreset>("MONTH");
  const [query, setQuery] = useState("");
  const [movementOpen, setMovementOpen] = useState(false);
  const [payableDetailId, setPayableDetailId] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(undefined);
    void getGlobalFinanceDashboardAction({ periodPreset, query: query.trim() || undefined }).then((result) => {
      if (!result.success) {
        setData(undefined);
        setError(result.error);
        return;
      }
      setData(result.data);
    });
  }, [periodPreset, query]);

  useEffect(() => {
    load();
  }, [load]);

  const openInstallments = useMemo(() => {
    if (!data) return [];
    return data.receivables.flatMap((rec) =>
      rec.installments
        .filter((inst) => Number(inst.balance) > 0 && inst.status !== "CANCELLED")
        .map((inst) => ({
          installmentId: inst.id,
          balance: inst.balance,
          label: `${rec.patient.name} · ${rec.code} · parcela ${inst.sequence} · saldo ${moneyBrl.format(Number(inst.balance))}`,
        })),
    );
  }, [data]);

  const openPayables = useMemo(() => {
    if (!data) return [];
    return data.payables
      .filter((row) => Number(row.balance) > 0 && row.status !== "CANCELLED")
      .map((row) => ({
        id: row.id,
        balance: row.balance,
        label: `${row.beneficiary} · ${row.description} · ${moneyBrl.format(Number(row.balance))}`,
      }));
  }, [data]);

  if (error) {
    return (
      <NivoraMainContent>
        <div className="surface-card p-5 text-destructive">
          <p className="font-semibold">Não foi possível carregar o Financeiro</p>
          <p className="mt-1 text-sm">{error}</p>
          <Button type="button" variant="outline" className="mt-3" onClick={load}>
            Tentar novamente
          </Button>
        </div>
      </NivoraMainContent>
    );
  }

  if (!data) {
    return (
      <NivoraMainContent>
        <PageSkeleton />
      </NivoraMainContent>
    );
  }

  return (
    <NivoraMainContent className="min-w-0 space-y-4">
      <header className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-[-0.03em] text-foreground sm:text-[1.625rem]">Financeiro</h1>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Gestão financeira global da clínica — recebíveis, contas a pagar e fluxo de caixa realizado.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={periodPreset} onValueChange={(v) => setPeriodPreset(v as PeriodPreset)}>
            <SelectTrigger className="h-10 w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MONTH">Mês atual</SelectItem>
              <SelectItem value="30">Últimos 30 dias</SelectItem>
              <SelectItem value="90">Últimos 90 dias</SelectItem>
              <SelectItem value="180">Últimos 180 dias</SelectItem>
            </SelectContent>
          </Select>
          {(canReceive || canManage) && (
            <Button type="button" className="h-10 gap-1.5" onClick={() => setMovementOpen(true)}>
              <Plus className="size-4" />
              Nova movimentação
            </Button>
          )}
        </div>
      </header>

      <section className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard
          label="Recebido no período"
          value={moneyBrl.format(Number(data.kpis.receivedInPeriod))}
          hint="Entradas efetivas"
          icon={ArrowDownCircle}
          tone="primary"
          size="compact"
          className="p-3.5"
        />
        <StatCard
          label="A receber"
          value={moneyBrl.format(Number(data.kpis.toReceive))}
          hint="Saldo em aberto"
          icon={Clock}
          tone="warning"
          size="compact"
          className="p-3.5"
        />
        <StatCard
          label="Despesas pagas"
          value={moneyBrl.format(Number(data.kpis.expensesPaidInPeriod))}
          hint="Saídas efetivas"
          icon={ArrowUpCircle}
          tone="neutral"
          size="compact"
          className="p-3.5"
        />
        <StatCard
          label="Contas a pagar"
          value={moneyBrl.format(Number(data.kpis.payablesPending))}
          hint="Pendente"
          icon={Wallet}
          tone="neutral"
          size="compact"
          className="p-3.5"
        />
        <StatCard
          label="Saldo do período"
          value={moneyBrl.format(Number(data.kpis.periodBalance))}
          hint="Recebido − pago"
          icon={CheckCircle2}
          tone="success"
          size="compact"
          className="p-3.5"
        />
        <StatCard
          label="Vencidos (receber)"
          value={moneyBrl.format(Number(data.kpis.overdueReceivables))}
          hint={`Inadimplência ${data.kpis.delinquencyRate}%`}
          icon={AlertCircle}
          tone="danger"
          size="compact"
          className="p-3.5"
        />
      </section>

      <GlobalFinanceCharts
        cashFlowSeries={data.charts.cashFlowSeries}
        expenseByCategory={data.charts.expenseByCategory}
        inflowByMethod={data.charts.inflowByMethod}
      />

      <div className="surface-card flex min-w-0 flex-col gap-2 p-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar paciente, recebível ou fornecedor"
            className="h-10 pl-8"
          />
        </div>
      </div>

      <div className="grid min-w-0 gap-3 xl:grid-cols-2">
        <section className="surface-card min-w-0 overflow-hidden">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">Contas a receber</h2>
            <p className="text-xs text-muted-foreground">Parcelas e saldos — origem rastreável por orçamento.</p>
          </div>
          <div className="max-h-[28rem] overflow-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="sticky top-0 bg-muted/80 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Paciente</th>
                  <th className="px-3 py-2 font-medium">Origem</th>
                  <th className="px-3 py-2 font-medium">Vencimento</th>
                  <th className="px-3 py-2 font-medium text-right">Saldo</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.receivables.flatMap((rec) =>
                  rec.installments.map((inst) => (
                    <tr key={inst.id} className="hover:bg-muted/30">
                      <td className="px-3 py-2">
                        <Link href={`/app/patients/${rec.patient.id}?tab=financeiro`} className="font-medium text-primary hover:underline">
                          {rec.patient.name}
                        </Link>
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {rec.budgetCode ? `Orç. ${rec.budgetCode}` : rec.code}
                      </td>
                      <td className="px-3 py-2 tabular-nums">{formatFinanceDate(inst.dueDate)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{moneyBrl.format(Number(inst.balance))}</td>
                      <td className="px-3 py-2">
                        <span className={financeStatusTone(inst.status)}>{financeStatusLabel(inst.status)}</span>
                      </td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
            {data.receivables.length === 0 ? (
              <p className="p-4 text-center text-sm text-muted-foreground">Nenhum recebível encontrado.</p>
            ) : null}
          </div>
        </section>

        <section className="surface-card min-w-0 overflow-hidden">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">Contas a pagar</h2>
            <p className="text-xs text-muted-foreground">Obrigações e despesas — saída só após pagamento registrado.</p>
          </div>
          <div className="max-h-[28rem] overflow-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="sticky top-0 bg-muted/80 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Beneficiário</th>
                  <th className="px-3 py-2 font-medium">Categoria</th>
                  <th className="px-3 py-2 font-medium">Vencimento</th>
                  <th className="px-3 py-2 font-medium text-right">Saldo</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium" aria-label="Ações" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.payables.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/30">
                    <td className="px-3 py-2">
                      <p className="font-medium text-foreground">{row.beneficiary}</p>
                      <p className="text-muted-foreground">{row.description}</p>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{row.categoryName ?? "—"}</td>
                    <td className="px-3 py-2 tabular-nums">{formatFinanceDate(row.dueDate)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{moneyBrl.format(Number(row.balance))}</td>
                    <td className="px-3 py-2">
                      <span className={financeStatusTone(row.status)}>{financeStatusLabel(row.status)}</span>
                    </td>
                    <td className="px-3 py-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-8 text-xs"
                        onClick={() => setPayableDetailId(row.id)}
                      >
                        Detalhes
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.payables.length === 0 ? (
              <p className="p-4 text-center text-sm text-muted-foreground">Nenhuma conta a pagar cadastrada.</p>
            ) : null}
          </div>
        </section>
      </div>

      <GlobalFinanceMovementDialog
        open={movementOpen}
        onOpenChange={setMovementOpen}
        onSuccess={load}
        openInstallments={openInstallments}
        openPayables={openPayables}
        canReceive={canReceive}
        canManage={canManage}
      />
      <GlobalFinancePayableDetailSheet
        payableId={payableDetailId}
        open={Boolean(payableDetailId)}
        onOpenChange={(next) => {
          if (!next) setPayableDetailId(null);
        }}
        canManage={canManage}
        onUpdated={load}
      />
    </NivoraMainContent>
  );
}
