"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BrainCircuit,
  CalendarDays,
  CalendarPlus,
  CircleDollarSign,
  Stethoscope,
  UserPlus,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { NivoraMainContent } from "@/modules/app-shell/components/nivora-main-content";
import { EmptyState } from "@/shared/components/empty-state";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { SectionCard } from "@/shared/components/section-card";
import { StatCard } from "@/shared/components/stat-card";
import { Button } from "@/shared/components/ui/button";
import { formatTime } from "@/modules/agenda/utils/agenda.utils";
import {
  INTELLIGENCE_CATEGORY_LABELS,
  INTELLIGENCE_PRIORITY_LABELS,
} from "@/modules/intelligence/dto/intelligence.dto";
import { getOperationalDashboardAction } from "../actions/dashboard.actions";
import type { OperationalDashboardDTO } from "../dto/dashboard.dto";

function formatShortDay(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(date);
}

export function NivoraDashboardView({ initialData }: { initialData: OperationalDashboardDTO }) {
  const [data, setData] = useState(initialData);
  const [error, setError] = useState<string>();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setError(undefined);
    void getOperationalDashboardAction().then((result) => {
      setRefreshing(false);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setData(result.data);
    });
  }, []);

  useEffect(() => {
    const id = window.setInterval(refresh, 5 * 60_000);
    return () => window.clearInterval(id);
  }, [refresh]);

  if (error && !data) {
    return (
      <NivoraMainContent>
        <EmptyState
          title="Não foi possível carregar o painel"
          description={error}
          actionLabel="Tentar novamente"
          onAction={refresh}
        />
      </NivoraMainContent>
    );
  }

  const chartRows =
    data.activity?.appointmentsLast7Days.map((row, index) => ({
      label: formatShortDay(row.date),
      agendamentos: row.count,
      pacientes: data.activity?.newPatientsLast7Days[index]?.count ?? 0,
    })) ?? [];

  const topIntelligenceCategories = data.intelligence
    ? (Object.entries(data.intelligence.countsByCategory) as [keyof typeof data.intelligence.countsByCategory, number][])
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
    : [];

  return (
    <NivoraMainContent className="min-w-0">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 space-y-1">
          <p className="text-sm text-muted-foreground">{data.dateLabelSp}</p>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-[1.75rem]">
            {data.greeting}
            {data.userDisplayName ? `, ${data.userDisplayName}` : ""}{" "}
            <span aria-hidden>👋</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{data.clinicName}</span>
            {data.daySummary ? ` · ${data.daySummary}` : null}
          </p>
        </div>
        {data.quickActions.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {data.quickActions.map((action) => (
              <Button key={action.id} asChild size="sm" variant="outline" className="min-h-10">
                <Link href={action.href}>
                  {action.id === "new_appointment" ? (
                    <CalendarPlus className="mr-1.5 size-4" />
                  ) : null}
                  {action.id === "new_patient" ? <UserPlus className="mr-1.5 size-4" /> : null}
                  {action.id === "open_finance" ? (
                    <CircleDollarSign className="mr-1.5 size-4" />
                  ) : null}
                  {action.id === "open_intelligence" ? (
                    <BrainCircuit className="mr-1.5 size-4" />
                  ) : null}
                  {action.id === "open_agenda" ? <CalendarDays className="mr-1.5 size-4" /> : null}
                  {action.label}
                </Link>
              </Button>
            ))}
          </div>
        ) : null}
      </header>

      {refreshing ? (
        <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">
          Atualizando indicadores…
        </p>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {data.agendaToday ? (
          <>
            <StatCard
              label="Agenda hoje"
              value={String(data.agendaToday.kpis.total)}
              hint={`${data.agendaToday.kpis.confirmed} confirmadas · ${data.agendaToday.kpis.completed} concluídas`}
              icon={CalendarDays}
              href="/app/agenda"
              tone="primary"
            />
            <StatCard
              label="Faltas hoje"
              value={String(data.agendaToday.kpis.noShow)}
              hint={`${data.agendaToday.kpis.canceled} cancelamento${data.agendaToday.kpis.canceled === 1 ? "" : "s"}`}
              icon={CalendarDays}
              tone="warning"
            />
          </>
        ) : null}
        {data.finance ? (
          <>
            <StatCard
              label="Recebido hoje"
              value={data.finance.receivedToday}
              hint={`No mês: ${data.finance.receivedMonth}`}
              icon={CircleDollarSign}
              href="/app/finance"
              tone="success"
            />
            <StatCard
              label="A receber"
              value={data.finance.toReceive}
              hint="Saldo em parcelas em aberto"
              icon={CircleDollarSign}
              tone="info"
            />
          </>
        ) : null}
        {data.patients ? (
          <StatCard
            label="Pacientes"
            value={String(data.patients.totalRegistered)}
            hint={`${data.patients.newInMonth} novo${data.patients.newInMonth === 1 ? "" : "s"} no mês`}
            icon={Users}
            href="/app/patients"
            tone="primary"
          />
        ) : null}
        {data.treatments ? (
          <StatCard
            label="Tratamentos ativos"
            value={String(data.treatments.activePlans)}
            hint={`${data.treatments.pendingContinuity} com etapas em andamento`}
            icon={Stethoscope}
            tone="neutral"
          />
        ) : null}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
        {data.agendaToday ? (
          <SectionCard
            title="Agenda do dia"
            description="Próximos atendimentos"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link href="/app/agenda">
                  Ver agenda
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
            }
          >
            {data.agendaToday.upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem próximo agendamento para hoje.</p>
            ) : (
              <ul className="divide-y divide-border">
                {data.agendaToday.upcoming.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center gap-2 py-3 text-sm">
                    <span className="w-14 shrink-0 font-semibold tabular-nums text-foreground">
                      {formatTime(item.startsAt)}
                    </span>
                    <Link
                      href={`/app/patients/${item.patientId}`}
                      className="min-w-0 flex-1 font-medium text-primary hover:underline"
                    >
                      {item.patientName}
                    </Link>
                    <span className="text-muted-foreground">{item.professionalName}</span>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                      {item.statusLabel}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        ) : null}

        {data.intelligence ? (
          <SectionCard
            title="Central de Inteligência"
            description={`${data.intelligence.totalOpen} pendência${data.intelligence.totalOpen === 1 ? "" : "s"} abertas`}
            action={
              <Button asChild variant="ghost" size="sm">
                <Link href="/app/intelligence">
                  Abrir Central
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
            }
          >
            {topIntelligenceCategories.length > 0 ? (
              <div className="mb-4 flex flex-wrap gap-2">
                {topIntelligenceCategories.map(([cat, count]) => (
                  <span
                    key={cat}
                    className="rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground"
                  >
                    {INTELLIGENCE_CATEGORY_LABELS[cat]} · {count}
                  </span>
                ))}
              </div>
            ) : null}
            {data.intelligence.highlights.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma pendência relevante no momento.</p>
            ) : (
              <ul className="space-y-3">
                {data.intelligence.highlights.map((item) => (
                  <li key={item.dedupeKey} className="rounded-lg border border-border/80 px-3 py-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/app/patients/${item.patientId}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {item.patientName}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">{item.reason}</p>
                      </div>
                      <span className="shrink-0 text-xs font-medium text-muted-foreground">
                        {INTELLIGENCE_PRIORITY_LABELS[item.priority]}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        ) : null}
      </div>

      {data.activity && chartRows.length > 0 ? (
        <SectionCard
          title="Resumo de atividade"
          description="Últimos 7 dias · visão operacional (não substitui Relatórios)"
          className="mt-6"
        >
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartRows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} width={32} />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    value,
                    name === "agendamentos" ? "Agendamentos" : "Novos pacientes",
                  ]}
                />
                <Legend
                  formatter={(value) =>
                    value === "agendamentos" ? "Agendamentos" : "Novos pacientes"
                  }
                />
                {data.agendaToday ? (
                  <Bar dataKey="agendamentos" fill="#0066FF" radius={[4, 4, 0, 0]} maxBarSize={32} />
                ) : null}
                {data.patients ? (
                  <Bar dataKey="pacientes" fill="#0D1B2A" radius={[4, 4, 0, 0]} maxBarSize={32} />
                ) : null}
              </BarChart>
            </ResponsiveContainer>
          </div>
          {data.agendaToday ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Atendimentos concluídos hoje:{" "}
              <span className="font-semibold text-foreground">{data.activity.completedToday}</span>
            </p>
          ) : null}
        </SectionCard>
      ) : null}

      {!data.agendaToday &&
      !data.finance &&
      !data.patients &&
      !data.treatments &&
      !data.intelligence ? (
        <div className="mt-8">
          <EmptyState
            title="Você não tem permissão para acessar este módulo"
            description="Solicite ao administrador acesso aos módulos operacionais."
          />
        </div>
      ) : null}
    </NivoraMainContent>
  );
}

export function NivoraDashboardSkeleton() {
  return (
    <NivoraMainContent>
      <PageSkeleton />
    </NivoraMainContent>
  );
}
