"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight, BrainCircuit, CalendarDays, CalendarPlus, CheckCircle2,
  CircleDollarSign, Clock3, Stethoscope, UserPlus, Users,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { NivoraMainContent } from "@/modules/app-shell/components/nivora-main-content";
import { EmptyState } from "@/shared/components/empty-state";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/components/ui/button";
import { formatTime } from "@/modules/agenda/utils/agenda.utils";
import { INTELLIGENCE_CATEGORY_LABELS, INTELLIGENCE_PRIORITY_LABELS } from "@/modules/intelligence/dto/intelligence.dto";
import { getOperationalDashboardAction } from "../actions/dashboard.actions";
import type { OperationalDashboardDTO } from "../dto/dashboard.dto";

type MetricTone = "blue" | "green" | "purple" | "red";
type Metric = { label: string; value: string; detail: string; icon: typeof CalendarDays; tone: MetricTone; href?: string };
const TONE: Record<MetricTone, string> = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  purple: "bg-violet-50 text-violet-600",
  red: "bg-rose-50 text-rose-600",
};

function formatShortDay(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(
    new Date(Date.UTC(year, month - 1, day, 12)),
  );
}

function MetricCard({ metric }: { metric: Metric }) {
  const Icon = metric.icon;
  const content = (
    <div className="flex h-full min-w-0 items-start gap-4 rounded-xl border border-slate-100 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,.05)]">
      <span className={"grid size-14 shrink-0 place-items-center rounded-xl " + TONE[metric.tone]}><Icon className="size-7" /></span>
      <span className="min-w-0">
        <span className="block text-sm text-slate-500">{metric.label}</span>
        <span className="mt-1 block truncate text-2xl font-bold tracking-tight text-slate-900">{metric.value}</span>
        <span className="mt-1 block text-xs leading-5 text-slate-500">{metric.detail}</span>
      </span>
    </div>
  );
  return metric.href ? <Link href={metric.href} className="block min-w-0 transition hover:-translate-y-0.5">{content}</Link> : content;
}

function Panel({ title, subtitle, action, className, children }: {
  title: string; subtitle?: string; action?: ReactNode; className?: string; children: ReactNode;
}) {
  return (
    <section className={"flex min-w-0 flex-col rounded-xl border border-slate-100 bg-white shadow-[0_1px_3px_rgba(15,23,42,.05)] " + (className ?? "")}>
      <header className="flex min-w-0 items-start justify-between gap-3 px-4 pb-3 pt-4 sm:px-5">
        <div className="min-w-0"><h2 className="truncate text-[15px] font-semibold tracking-tight text-slate-900">{title}</h2>{subtitle && <p className="mt-0.5 truncate text-xs text-slate-500">{subtitle}</p>}</div>
        {action && <div className="shrink-0">{action}</div>}
      </header>
      <div className="min-w-0 flex-1 px-4 pb-4 sm:px-5 sm:pb-5">{children}</div>
    </section>
  );
}

export function NivoraDashboardView({ initialData }: { initialData: OperationalDashboardDTO }) {
  const [data, setData] = useState(initialData);
  const [error, setError] = useState<string>();
  const [refreshing, setRefreshing] = useState(false);
  const inFlight = useRef(false);

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setRefreshing(true);
    setError(undefined);
    try {
      const result = await getOperationalDashboardAction();
      if (!result.success) setError(result.error);
      else setData(result.data);
    } catch {
      setError("Não foi possível atualizar os indicadores. Tente novamente.");
    } finally {
      inFlight.current = false;
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => void refresh(), 5 * 60_000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  if (error && !data) return <NivoraMainContent><EmptyState title="Não foi possível carregar o painel" description={error} actionLabel="Tentar novamente" onAction={() => void refresh()} /></NivoraMainContent>;

  const chartRows = data.activity?.appointmentsLast7Days.map((row, index) => ({
    label: formatShortDay(row.date),
    agendamentos: row.count,
    pacientes: data.activity?.newPatientsLast7Days[index]?.count ?? 0,
  })) ?? [];
  const alerts = data.intelligence?.highlights.slice(0, 4) ?? [];
  const metrics: Metric[] = [];

  if (data.agendaToday) metrics.push({
    label: "Consultas hoje",
    value: String(data.agendaToday.kpis.total),
    detail: data.agendaToday.kpis.confirmed + " confirmadas · " + data.agendaToday.kpis.completed + " concluídas",
    icon: CalendarDays, tone: "blue", href: "/app/agenda",
  });
  if (data.finance) metrics.push({
    label: "Recebido hoje",
    value: data.finance.receivedToday,
    detail: data.finance.toReceive + " a receber",
    icon: CircleDollarSign, tone: "green", href: "/app/finance",
  });
  if (data.patients) metrics.push({
    label: "Novos pacientes",
    value: String(data.patients.newInMonth),
    detail: data.patients.totalRegistered.toLocaleString("pt-BR") + " pacientes cadastrados",
    icon: Users, tone: "purple", href: "/app/patients",
  });
  if (data.treatments) metrics.push({
    label: "Tratamentos ativos",
    value: String(data.treatments.activePlans),
    detail: data.treatments.pendingContinuity + " com etapas em andamento",
    icon: Stethoscope, tone: "red",
  });

  const dateLabel = data.dateLabelSp.replace(/^Hoje,?\s*/i, "");

  return (
    <NivoraMainContent className="!max-w-none !space-y-5 px-3 pt-6 sm:px-4 lg:px-6">
      <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-slate-900 sm:text-[30px]">Olá, {data.userDisplayName || "seja bem-vindo"} <span aria-hidden>👋</span></h1>
          <p className="mt-1 text-sm text-slate-500">Aqui está o resumo da sua clínica hoje, {dateLabel}.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700"><CalendarDays className="size-4 text-blue-600" />{dateLabel}</span>
          {data.quickActions.some((item) => item.id === "new_appointment") && <Button asChild className="min-h-10"><Link href="/app/agenda"><CalendarPlus className="mr-2 size-4" />Novo agendamento</Link></Button>}
        </div>
      </header>

      {refreshing && <p className="text-xs text-slate-500" aria-live="polite">Atualizando indicadores…</p>}
      {error && <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800" role="status">{error}</p>}

      <section aria-label="Indicadores da clínica" className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {metrics.map((metric) => <MetricCard key={metric.label} metric={metric} />)}
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.48fr)_minmax(340px,1fr)]">
        {data.agendaToday && (
          <Panel title="Agenda de hoje" subtitle={data.daySummary ?? "Próximos atendimentos da clínica"} className="min-h-[420px]"
            action={<Button asChild variant="ghost" size="sm" className="text-blue-600"><Link href="/app/agenda">Ver agenda completa <ArrowRight className="ml-1 size-4" /></Link></Button>}>
            {data.agendaToday.upcoming.length === 0 ? (
              <div className="grid min-h-[310px] place-items-center text-center">
                <div><span className="mx-auto grid size-12 place-items-center rounded-xl bg-blue-50 text-blue-600"><CalendarDays className="size-6" /></span>
                  <p className="mt-3 text-sm font-semibold text-slate-800">Sem próximos atendimentos</p><p className="mt-1 text-xs text-slate-500">Os agendamentos de hoje aparecerão aqui.</p>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {data.agendaToday.upcoming.map((item, index) => (
                  <li key={item.id} className="grid grid-cols-[48px_36px_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                    <span className="text-xs font-medium tabular-nums text-slate-500">{formatTime(item.startsAt)}</span>
                    <span className={"grid size-9 place-items-center rounded-full text-xs font-semibold " + (index % 2 === 0 ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-700")} aria-hidden>
                      {item.patientName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}
                    </span>
                    <div className="min-w-0 border-l-4 border-blue-400 pl-3">
                      <Link href={"/app/patients/" + item.patientId} className="block truncate text-sm font-semibold text-slate-900 hover:text-blue-700">{item.patientName}</Link>
                      <span className="block truncate text-xs text-slate-500">{item.professionalName}</span>
                    </div>
                    <span className="hidden rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 sm:inline-flex">{item.statusLabel}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}

        <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-1">
          {data.activity && chartRows.length > 0 && (
            <Panel title="Atividade da semana" subtitle="Agendamentos e novos pacientes · últimos 7 dias" className="min-h-[224px]">
              <div className="h-[140px] w-full min-w-0"><ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartRows} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8edf4" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value: number, name: string) => [value, name === "agendamentos" ? "Agendamentos" : "Novos pacientes"]} />
                  <Legend formatter={(value) => value === "agendamentos" ? "Agendamentos" : "Novos pacientes"} wrapperStyle={{ fontSize: 11 }} />
                  {data.agendaToday && <Bar dataKey="agendamentos" fill="#0066ff" radius={[4, 4, 0, 0]} maxBarSize={22} />}
                  {data.patients && <Bar dataKey="pacientes" fill="#25ae75" radius={[4, 4, 0, 0]} maxBarSize={22} />}
                </BarChart>
              </ResponsiveContainer></div>
            </Panel>
          )}

          {data.intelligence && <Panel title="O que precisa da sua atenção?" className="min-h-[206px]"
            action={<Button asChild variant="ghost" size="sm" className="text-blue-600"><Link href="/app/intelligence">Ver todas <ArrowRight className="ml-1 size-4" /></Link></Button>}>
            {alerts.length === 0 ? <p className="py-6 text-sm text-slate-500">Nenhuma oportunidade no momento.</p> : (
              <ul className="divide-y divide-slate-100">
                {alerts.map((item) => <li key={item.dedupeKey} className="flex min-w-0 items-center gap-2.5 py-0.5">
                  <span className={"grid size-7 shrink-0 place-items-center rounded-lg " + (item.priority === "HIGH" ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600")}>
                    {item.priority === "HIGH" ? <Clock3 className="size-3.5" /> : <BrainCircuit className="size-3.5" />}
                  </span>
                  <div className="min-w-0 flex-1"><Link href={"/app/patients/" + item.patientId} className="block truncate text-xs font-semibold leading-4 text-slate-900 hover:text-blue-700">{item.patientName}</Link>
                    <p className="truncate text-[11px] leading-3 text-slate-500">{INTELLIGENCE_CATEGORY_LABELS[item.category]} · {item.reason}</p></div>
                  <span className="hidden shrink-0 text-[11px] font-medium text-slate-500 md:inline">{INTELLIGENCE_PRIORITY_LABELS[item.priority]}</span>
                </li>)}
              </ul>
            )}
          </Panel>}
        </div>
      </div>

      <section aria-label="Resumo e ações" className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-3">
        {data.patients && <Panel title="Pacientes da clínica" subtitle="Visão geral dos cadastros" action={<Button asChild variant="ghost" size="sm" className="text-blue-600"><Link href="/app/patients">Ver todos <ArrowRight className="ml-1 size-4" /></Link></Button>}>
          <div className="flex items-center gap-4"><span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-600"><Users className="size-5" /></span>
            <div><p className="text-2xl font-bold tracking-tight text-slate-900">{data.patients.totalRegistered.toLocaleString("pt-BR")}</p><p className="text-xs text-slate-500">{data.patients.newInMonth} novos neste mês</p></div>
          </div>
        </Panel>}
        {data.treatments && <Panel title="Tratamentos em andamento" subtitle="Planos ativos e continuidade">
          <div className="grid grid-cols-2 gap-3"><div className="rounded-lg bg-blue-50/70 p-3"><p className="text-xs text-slate-500">Planos ativos</p><p className="mt-1 text-xl font-bold text-slate-900">{data.treatments.activePlans}</p></div>
            <div className="rounded-lg bg-emerald-50/70 p-3"><p className="text-xs text-slate-500">Com etapas</p><p className="mt-1 text-xl font-bold text-slate-900">{data.treatments.pendingContinuity}</p></div>
          </div>
          <Link href="/app/treatment-plans" className="mt-3 inline-flex items-center text-sm font-medium text-blue-600">Acessar tratamentos <ArrowRight className="ml-1 size-4" /></Link>
        </Panel>}
        <Panel title="Ações rápidas" subtitle="Atalhos para as rotinas principais">
          <div className="grid gap-1">{data.quickActions.map((action) => <Link key={action.id} href={action.href} className="flex min-h-9 items-center justify-between rounded-lg px-2 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700">
            <span className="flex min-w-0 items-center gap-2 truncate">
              {action.id === "new_appointment" && <CalendarPlus className="size-4 shrink-0" />}
              {action.id === "new_patient" && <UserPlus className="size-4 shrink-0" />}
              {action.id === "open_intelligence" && <BrainCircuit className="size-4 shrink-0" />}
              {action.id === "open_finance" && <CircleDollarSign className="size-4 shrink-0" />}
              {action.id === "open_agenda" && <CalendarDays className="size-4 shrink-0" />}
              {action.label}
            </span><ArrowRight className="size-4 shrink-0" />
          </Link>)}
            {data.intelligence && <p className="mt-1 flex items-center gap-2 border-t border-slate-100 pt-2 text-xs text-slate-500"><CheckCircle2 className="size-4 text-emerald-600" />{data.intelligence.totalOpen} pendências para acompanhar</p>}
          </div>
        </Panel>
      </section>

      {metrics.length === 0 && <EmptyState title="Você não tem permissão para acessar este módulo" description="Solicite ao administrador acesso aos módulos operacionais." />}
    </NivoraMainContent>
  );
}

export function NivoraDashboardSkeleton() {
  return <NivoraMainContent><PageSkeleton /></NivoraMainContent>;
}
