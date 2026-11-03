"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CalendarDays,
  ClipboardList,
  Download,
  FileText,
  Stethoscope,
  Users,
} from "lucide-react";
import { NivoraMainContent } from "@/modules/app-shell/components/nivora-main-content";
import { EmptyState } from "@/shared/components/empty-state";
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
import { toast } from "sonner";
import { cn } from "@/shared/lib/utils";
import {
  exportReportsCsvAction,
  getReportsDashboardAction,
} from "../actions/reports.actions";
import {
  REPORTS_CATEGORY_LABELS,
  type ReportsCategory,
  type ReportsDashboardDTO,
} from "../dto/reports.dto";
import { ReportsHeatmap } from "./reports-heatmap";

type PeriodPreset = "MONTH" | "30" | "90" | "180" | "CUSTOM";

const APPOINTMENT_STATUS_OPTIONS = [
  { value: "all", label: "Todos os status" },
  { value: "COMPLETED", label: "Concluídos" },
  { value: "CONFIRMED", label: "Confirmados" },
  { value: "NO_SHOW", label: "Faltas" },
  { value: "CANCELED", label: "Cancelados" },
  { value: "SCHEDULED", label: "Agendados" },
] as const;

const PIE_COLORS = ["#0066FF", "#0D1B2A", "#1FA24A", "#F59E0B", "#6366F1", "#EF4444"];

const TABS: ReportsCategory[] = [
  "overview",
  "patients",
  "appointments",
  "procedures",
  "treatments",
  "budgets",
  "team",
  "inventory",
];

export function NivoraReportsView() {
  const [data, setData] = useState<ReportsDashboardDTO>();
  const [error, setError] = useState<string>();
  const [tab, setTab] = useState<ReportsCategory>("overview");
  const [periodPreset, setPeriodPreset] = useState<PeriodPreset>("MONTH");
  const [customFromDate, setCustomFromDate] = useState("");
  const [customToDate, setCustomToDate] = useState("");
  const [professionalId, setProfessionalId] = useState<string>("all");
  const [appointmentStatus, setAppointmentStatus] = useState<string>("all");
  const [isPending, startTransition] = useTransition();

  const load = useCallback(() => {
    setError(undefined);
    startTransition(() => {
      void getReportsDashboardAction({
        periodPreset: periodPreset === "CUSTOM" ? undefined : periodPreset,
        fromDate: periodPreset === "CUSTOM" ? customFromDate || undefined : undefined,
        toDate: periodPreset === "CUSTOM" ? customToDate || undefined : undefined,
        professionalId: professionalId === "all" ? undefined : professionalId,
        appointmentStatus:
          appointmentStatus === "all"
            ? undefined
            : (appointmentStatus as
                | "SCHEDULED"
                | "CONFIRMED"
                | "WAITING"
                | "IN_PROGRESS"
                | "COMPLETED"
                | "CANCELED"
                | "NO_SHOW"),
      }).then((result) => {
        if (!result.success) {
          setData(undefined);
          setError(result.error);
          return;
        }
        setData(result.data);
      });
    });
  }, [appointmentStatus, customFromDate, customToDate, periodPreset, professionalId]);

  useEffect(() => {
    load();
  }, [load]);

  const exportCsv = useCallback(() => {
    const category =
      tab === "inventory" || tab === "overview" ? "overview" : tab;
    void exportReportsCsvAction({
      category,
      periodPreset: periodPreset === "CUSTOM" ? undefined : periodPreset,
      fromDate: periodPreset === "CUSTOM" ? customFromDate || undefined : undefined,
      toDate: periodPreset === "CUSTOM" ? customToDate || undefined : undefined,
      professionalId: professionalId === "all" ? undefined : professionalId,
      appointmentStatus:
        appointmentStatus === "all" ? undefined : appointmentStatus,
    }).then((result) => {
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      const blob = new Blob([result.data.content], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = result.data.filename;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Exportação concluída.");
    });
  }, [appointmentStatus, customFromDate, customToDate, periodPreset, professionalId, tab]);

  const periodHint = useMemo(() => {
    if (!data) return "";
    const fmt = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" });
    const from = new Date(data.period.from);
    const to = new Date(data.period.to);
    return `${data.period.fromDateSp} — ${data.period.toDateSp} (${fmt.format(from)} – ${fmt.format(to)}, horário de Brasília)`;
  }, [data]);

  if (error) {
    return (
      <NivoraMainContent>
        <div className="surface-card border border-[#E5EAF0] p-5">
          <p className="font-semibold text-destructive">Não foi possível carregar os Relatórios</p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          <Button type="button" className="mt-4" onClick={load}>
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
    <NivoraMainContent>
      <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0D1B2A]">Relatórios</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Indicadores operacionais da clínica — pacientes, agenda, procedimentos e conversão de
            orçamentos.
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">Período: {periodHint}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={periodPreset} onValueChange={(v) => setPeriodPreset(v as PeriodPreset)}>
            <SelectTrigger className="w-[160px] bg-white">
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MONTH">Mês atual</SelectItem>
              <SelectItem value="30">Últimos 30 dias</SelectItem>
              <SelectItem value="90">Últimos 90 dias</SelectItem>
              <SelectItem value="180">Últimos 180 dias</SelectItem>
              <SelectItem value="CUSTOM">Personalizado</SelectItem>
            </SelectContent>
          </Select>
          {periodPreset === "CUSTOM" ? (
            <>
              <Input
                type="date"
                className="w-[150px] bg-white"
                value={customFromDate}
                onChange={(e) => setCustomFromDate(e.target.value)}
                aria-label="Data inicial"
              />
              <Input
                type="date"
                className="w-[150px] bg-white"
                value={customToDate}
                onChange={(e) => setCustomToDate(e.target.value)}
                aria-label="Data final"
              />
              <Button type="button" variant="secondary" size="sm" onClick={load} disabled={!customFromDate || !customToDate}>
                Aplicar
              </Button>
            </>
          ) : null}
          <Select value={appointmentStatus} onValueChange={setAppointmentStatus}>
            <SelectTrigger className="w-[170px] bg-white">
              <SelectValue placeholder="Status agenda" />
            </SelectTrigger>
            <SelectContent>
              {APPOINTMENT_STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {data.professionals.length > 0 ? (
            <Select value={professionalId} onValueChange={setProfessionalId}>
              <SelectTrigger className="w-[200px] bg-white">
                <SelectValue placeholder="Profissional" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os profissionais</SelectItem>
                {data.professionals.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          <Button
            type="button"
            variant="outline"
            className="border-[#E5EAF0] bg-white"
            disabled={isPending || tab === "inventory"}
            onClick={exportCsv}
          >
            <Download className="mr-2 h-4 w-4" />
            Exportar CSV
          </Button>
        </div>
      </header>

      <nav className="surface-card border border-[#E5EAF0] bg-white p-1.5">
        <div className="flex gap-1 overflow-x-auto [scrollbar-width:thin]">
          {TABS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "min-h-10 shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition",
                tab === id
                  ? "bg-[#0066FF] text-white shadow-sm"
                  : "text-muted-foreground hover:bg-[#F5F7FA] hover:text-foreground",
              )}
            >
              {REPORTS_CATEGORY_LABELS[id]}
            </button>
          ))}
        </div>
      </nav>

      {isPending ? (
        <p className="text-xs text-muted-foreground">Atualizando indicadores…</p>
      ) : null}

      {tab === "overview" ? <OverviewTab data={data} /> : null}
      {tab === "patients" ? <PatientsTab data={data} /> : null}
      {tab === "appointments" ? <AppointmentsTab data={data} /> : null}
      {tab === "procedures" ? <ProceduresTab data={data} /> : null}
      {tab === "treatments" ? <TreatmentsTab data={data} /> : null}
      {tab === "budgets" ? <BudgetsTab data={data} /> : null}
      {tab === "team" ? <TeamTab data={data} /> : null}
      {tab === "inventory" ? <InventoryTab data={data} /> : null}
    </NivoraMainContent>
  );
}

function OverviewTab({ data }: { data: ReportsDashboardDTO }) {
  const o = data.overview;
  const budgetStatus = data.budgets
    ? [
        { name: "Aprovados", value: data.budgets.approvedInPeriod },
        { name: "Pendentes", value: data.budgets.pendingInPeriod },
        { name: "Recusados", value: data.budgets.rejectedInPeriod },
      ].filter((item) => item.value > 0)
    : [];
  const treatmentStatus = data.treatments
    ? [
        { name: "Em andamento", value: data.treatments.active },
        { name: "Concluídos", value: data.treatments.completedPortfolio },
        { name: "Interrompidos", value: data.treatments.cancelled },
      ].filter((item) => item.value > 0)
    : [];
  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 xl:grid-cols-4">
        {o.newPatients != null ? (
          <StatCard
            size="compact"
            label="Novos pacientes"
            value={String(o.newPatients)}
            icon={Users}
            tone="primary"
          />
        ) : null}
        {o.returningPatients != null ? (
          <StatCard
            size="compact"
            label="Pacientes em retorno"
            value={String(o.returningPatients)}
            icon={Users}
            tone="info"
          />
        ) : null}
        {o.appointmentsCompleted != null ? (
          <StatCard
            size="compact"
            label="Atendimentos realizados"
            value={String(o.appointmentsCompleted)}
            hint={o.attendanceRate != null ? `Comparecimento ${o.attendanceRate.toLocaleString("pt-BR")}%` : undefined}
            icon={CalendarDays}
            tone="info"
          />
        ) : null}
        {o.proceduresDone != null ? (
          <StatCard
            size="compact"
            label="Procedimentos realizados"
            value={String(o.proceduresDone)}
            icon={Stethoscope}
            tone="success"
          />
        ) : null}
      </div>
      <div className="grid min-w-0 gap-3 xl:grid-cols-12">
        {data.appointments ? (
          <div className="xl:col-span-7">
            <ChartCard empty={!data.appointments.evolutionSeries.some((point) => point.value > 0)} title="Evolução de atendimentos" subtitle="Agendamentos por dia no período selecionado.">
              <LineSeries data={data.appointments.evolutionSeries} />
            </ChartCard>
          </div>
        ) : null}
        {data.procedures ? (
          <div className="xl:col-span-5">
            <ChartCard empty={!data.procedures.top.some((point) => point.count > 0)} title="Procedimentos mais realizados" subtitle="Procedimentos concluídos no período.">
              <BarSeries data={data.procedures.top.map((row) => ({ name: row.name, value: row.count }))} layout="vertical" />
            </ChartCard>
          </div>
        ) : null}
        {data.patients ? (
          <div className="xl:col-span-4">
            <ChartCard title="Novos pacientes" subtitle="Cadastros por data de criação.">
              <LineSeries data={data.patients.registrationsSeries} />
            </ChartCard>
          </div>
        ) : null}
        {data.budgets ? (
          <div className="xl:col-span-4">
            <ChartCard empty={!budgetStatus.length} title="Situação dos orçamentos" subtitle="Orçamentos enviados no período.">
              <PieSeries data={budgetStatus} />
            </ChartCard>
          </div>
        ) : null}
        {data.treatments ? (
          <div className="xl:col-span-4">
            <ChartCard title="Status dos tratamentos" subtitle="Carteira atual de tratamentos.">
              <PieSeries data={treatmentStatus} />
            </ChartCard>
          </div>
        ) : null}
        {data.appointments ? (
          <div className="xl:col-span-6">
            <ChartCard empty={data.appointments.heatmapMax <= 0} title="Horários de maior movimento" subtitle="Distribuição dos atendimentos por dia e horário.">
              {data.appointments.heatmapMax > 0 ? (
                <ReportsHeatmap cells={data.appointments.heatmap} max={data.appointments.heatmapMax} />
              ) : <p className="flex h-full items-center justify-center text-sm text-muted-foreground">Sem dados de movimento no período.</p>}
            </ChartCard>
          </div>
        ) : null}
        {data.team ? (
          <div className="xl:col-span-6">
            <ChartCard empty={!data.team.rows.length} title="Atendimentos por profissional" subtitle="Concluídos, faltas e cancelamentos no período.">
              {data.team.rows.length ? (
                <div className="h-full overflow-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-2 font-medium">Profissional</th><th className="px-2 py-2 text-right font-medium">Atendidos</th><th className="px-2 py-2 text-right font-medium">Faltas</th><th className="py-2 text-right font-medium">Cancelados</th></tr></thead>
                    <tbody>{data.team.rows.slice(0, 6).map((row) => <tr key={row.professionalId} className="border-b last:border-0"><td className="truncate py-2 font-medium">{row.name}</td><td className="px-2 py-2 text-right tabular-nums">{row.completed}</td><td className="px-2 py-2 text-right tabular-nums">{row.noShow}</td><td className="py-2 text-right tabular-nums">{row.canceled}</td></tr>)}</tbody>
                  </table>
                </div>
              ) : <p className="flex h-full items-center justify-center text-sm text-muted-foreground">Sem atendimentos para comparar no período.</p>}
            </ChartCard>
          </div>
        ) : null}
      </div>
      {o.comparisons.length > 0 ? (
        <div className="surface-card border border-[#E5EAF0] bg-white p-4">
          <h3 className="text-sm font-semibold text-[#0D1B2A]">Comparação com período anterior</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Mesma duração imediatamente antes do intervalo selecionado.</p>
          <ul className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 xl:grid-cols-4">
            {o.comparisons.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-2 border-b border-[#E5EAF0]/80 pb-2">
                <span className="truncate text-muted-foreground">{row.label}</span>
                <span className="shrink-0 font-medium text-[#0D1B2A]">{row.current} <span className="text-xs font-normal text-muted-foreground">({row.delta >= 0 ? "+" : ""}{row.delta})</span></span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function PatientsTab({ data }: { data: ReportsDashboardDTO }) {
  if (!data.patients) {
    return (
      <EmptyState
        title="Sem permissão ou módulo indisponível"
        description="Você não tem acesso aos indicadores de pacientes."
      />
    );
  }
  const p = data.patients;
  const pie = [
    { name: "Novos atendidos", value: p.newAttended ?? 0 },
    { name: "Recorrentes", value: p.returningAttended ?? 0 },
  ].filter((x) => x.value > 0);

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <StatCard size="compact" label="Novos cadastros (série)" value={String(p.registrationsSeries.reduce((s, x) => s + x.value, 0))} icon={Users} tone="primary" />
        <StatCard size="compact" label="Recorrentes no período" value={String(p.returningAttended ?? "—")} icon={Users} tone="info" />
        <StatCard
          size="compact"
          label="Retenção"
          value={p.retentionRate != null ? `${p.retentionRate}%` : "—"}
          hint={
            p.retentionRate == null && (p.returningAttended ?? 0) === 0
              ? "Sem recorrentes no período"
              : undefined
          }
          icon={Users}
          tone="success"
        />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartCard title="Novos cadastros" subtitle="Por data de criação do paciente.">
          <LineSeries data={p.registrationsSeries} />
        </ChartCard>
        <ChartCard title="Pacientes atendidos (únicos)" subtitle="Por dia — consultas concluídas.">
          <LineSeries data={p.attendedSeries} />
        </ChartCard>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartCard title="Situação do cadastro" subtitle="Distribuição atual (não filtrada por período).">
          <PieSeries data={p.statusDistribution.map((s) => ({ name: s.label, value: s.count }))} />
        </ChartCard>
        <ChartCard title="Novos vs recorrentes (atendidos)" subtitle="Indivíduos únicos no período.">
          {pie.length === 0 ? (
            <p className="flex h-48 items-center justify-center text-sm text-muted-foreground">
              Sem atendimentos concluídos no período.
            </p>
          ) : (
            <PieSeries data={pie} />
          )}
        </ChartCard>
      </div>
    </section>
  );
}

function AppointmentsTab({ data }: { data: ReportsDashboardDTO }) {
  if (!data.appointments) {
    return (
      <EmptyState
        title="Agenda indisponível"
        description="Ative o módulo Agenda ou solicite permissão agenda:view."
      />
    );
  }
  const a = data.appointments;
  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <MiniKpi label="Total" value={a.total} />
        <MiniKpi label="Concluídos" value={a.completed} />
        <MiniKpi label="Confirmados" value={a.confirmed} />
        <MiniKpi label="Faltas" value={a.noShow} />
        <MiniKpi label="Cancelados" value={a.canceled} />
      </div>
      {a.attendanceRate != null ? (
        <p className="text-sm text-muted-foreground">
          Taxa de comparecimento:{" "}
          <span className="font-semibold text-foreground">
            {a.attendanceRate.toLocaleString("pt-BR")}%
          </span>{" "}
          (concluídos ÷ concluídos + faltas)
        </p>
      ) : null}
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartCard title="Evolução" subtitle="Agendamentos por dia.">
          <LineSeries data={a.evolutionSeries} />
        </ChartCard>
        <ChartCard title="Por status" subtitle="Distribuição no período.">
          <BarSeries data={a.statusDistribution.map((s) => ({ name: s.label, value: s.count }))} />
        </ChartCard>
      </div>
      <ChartCard title="Por dia da semana" subtitle="Horário de início (fuso São Paulo).">
        <BarSeries data={a.weekdaySeries.map((w) => ({ name: w.name, value: w.count }))} />
      </ChartCard>
      <div className="surface-card border border-[#E5EAF0] bg-white p-4">
        <h3 className="text-sm font-semibold text-[#0D1B2A]">Mapa de calor — horários</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Intensidade por dia da semana e hora; exclui cancelados.
        </p>
        <div className="mt-4">
          {a.heatmapMax === 0 ? (
            <EmptyState title="Sem movimento" description="Nenhum agendamento no período para o mapa." />
          ) : (
            <ReportsHeatmap cells={a.heatmap} max={a.heatmapMax} />
          )}
        </div>
      </div>
    </section>
  );
}

function ProceduresTab({ data }: { data: ReportsDashboardDTO }) {
  if (!data.procedures) {
    return <EmptyState title="Sem dados de procedimentos" description="Nenhum registro clínico concluído disponível." />;
  }
  const pr = data.procedures;
  return (
    <section className="space-y-4">
      <StatCard size="compact" label="Realizados no período" value={String(pr.total)} icon={Stethoscope} tone="primary" />
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartCard title="Mais realizados" subtitle="Odontograma — status concluído.">
          <BarSeries data={pr.top.map((t) => ({ name: t.name, value: t.count }))} layout="vertical" />
        </ChartCard>
        <ChartCard title="Evolução diária" subtitle="Por data de conclusão.">
          <LineSeries data={pr.evolutionSeries} />
        </ChartCard>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartCard title="Evolução mensal" subtitle="Procedimentos concluídos por mês (SP).">
          <LineSeries data={pr.monthlySeries} />
        </ChartCard>
        {pr.byCategory.length > 0 ? (
          <ChartCard title="Por categoria (planos)" subtitle="Itens de plano concluídos com catálogo vinculado.">
            <PieSeries data={pr.byCategory.map((c) => ({ name: c.name, value: c.count }))} />
          </ChartCard>
        ) : (
          <ChartCard title="Por categoria" subtitle="Sem vínculo com catálogo no período.">
            <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Nenhuma etapa de plano concluída com categoria.
            </p>
          </ChartCard>
        )}
      </div>
    </section>
  );
}

function TreatmentsTab({ data }: { data: ReportsDashboardDTO }) {
  if (!data.treatments) {
    return (
      <EmptyState
        title="Tratamentos indisponíveis"
        description="Permissão treatment_plans:view ou feature treatments necessária."
      />
    );
  }
  const t = data.treatments;
  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      <MiniKpi label="Em andamento" value={t.active} />
      <MiniKpi label="Concluídos (carteira)" value={t.completedPortfolio} />
      <MiniKpi label="Interrompidos" value={t.cancelled} />
      <MiniKpi label="Iniciados no período" value={t.startedInPeriod} />
      <MiniKpi label="Concluídos no período" value={t.completedInPeriod} />
      <MiniKpi label="Etapas pendentes" value={t.pendingItems} />
    </section>
  );
}

function BudgetsTab({ data }: { data: ReportsDashboardDTO }) {
  if (!data.budgets) {
    return (
      <EmptyState title="Orçamentos indisponíveis" description="Sem permissão budgets:view ou feature desligada." />
    );
  }
  const b = data.budgets;
  return (
    <section className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Conversão comercial — não substitui recebimentos do Financeiro. Taxa de cohorte: aprovados entre
        orçamentos com envio no período.
      </p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MiniKpi label="Enviados" value={b.sentInPeriod} />
        <MiniKpi label="Aprovados" value={b.approvedInPeriod} />
        <MiniKpi label="Recusados" value={b.rejectedInPeriod} />
        <MiniKpi label="Pendentes" value={b.pendingInPeriod} />
      </div>
      <p className="text-sm text-muted-foreground">
        Coorte de envio no período:{" "}
        <span className="font-semibold text-foreground">{b.cohortSent}</span> enviados,{" "}
        <span className="font-semibold text-foreground">{b.cohortApproved}</span> aprovados.
        {b.approvalRateCohort != null ? (
          <>
            {" "}
            Taxa:{" "}
            <span className="font-semibold text-[#0066FF]">
              {b.approvalRateCohort.toLocaleString("pt-BR")}%
            </span>
          </>
        ) : (
          <> Taxa indisponível (nenhum orçamento enviado na coorte).</>
        )}
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartCard title="Envios" subtitle="Por data de envio.">
          <LineSeries data={b.evolutionSent} />
        </ChartCard>
        <ChartCard title="Aprovações" subtitle="Por data de aprovação.">
          <LineSeries data={b.evolutionApproved} />
        </ChartCard>
      </div>
    </section>
  );
}

function TeamTab({ data }: { data: ReportsDashboardDTO }) {
  if (!data.team || data.team.rows.length === 0) {
    return (
      <EmptyState
        title="Sem desempenho por profissional"
        description="Não há agendamentos no período para agregar."
      />
    );
  }
  return (
    <section className="surface-card overflow-x-auto border border-[#E5EAF0] bg-white">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-[#E5EAF0] text-left text-muted-foreground">
            <th className="p-3 font-medium">Profissional</th>
            <th className="p-3 font-medium">Concluídos</th>
            <th className="p-3 font-medium">Faltas</th>
            <th className="p-3 font-medium">Cancelamentos</th>
            <th className="p-3 font-medium">Procedimentos</th>
          </tr>
        </thead>
        <tbody>
          {data.team.rows.map((row) => (
            <tr key={row.professionalId} className="border-b border-[#E5EAF0]/80">
              <td className="p-3 font-medium text-[#0D1B2A]">{row.name}</td>
              <td className="p-3">{row.completed}</td>
              <td className="p-3">{row.noShow}</td>
              <td className="p-3">{row.canceled}</td>
              <td className="p-3">{row.procedures}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function InventoryTab({ data }: { data: ReportsDashboardDTO }) {
  return (
    <EmptyState
      title="Estoque indisponível"
      description={data.inventory.reason}
      icon={ClipboardList}
    />
  );
}

function MiniKpi({ label, value }: { label: string; value: number }) {
  return (
    <div className="surface-card border border-[#E5EAF0] bg-white p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-[#0D1B2A]">{value}</p>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  empty = false,
  children,
}: {
  title: string;
  subtitle: string;
  empty?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="surface-card min-w-0 border border-[#E5EAF0] bg-white p-4">
      <h3 className="text-sm font-semibold text-[#0D1B2A]">{title}</h3>
      <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
      <div className={cn("mt-4 min-w-0", empty ? "min-h-10" : "h-52")}>{children}</div>
    </div>
  );
}

function LineSeries({ data }: { data: { label: string; value: number }[] }) {
  if (data.every((d) => d.value === 0)) {
    return (
      <p className="py-3 text-center text-sm text-muted-foreground">
        Sem dados no período.
      </p>
    );
  }
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" />
        <XAxis dataKey="label" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
        <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={32} />
        <Tooltip />
        <Line type="monotone" dataKey="value" stroke="#0066FF" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function BarSeries({
  data,
  layout = "horizontal",
}: {
  data: { name: string; value: number }[];
  layout?: "horizontal" | "vertical";
}) {
  if (data.length === 0 || data.every((point) => point.value === 0)) {
    return (
      <p className="py-3 text-center text-sm text-muted-foreground">
        Sem dados no período.
      </p>
    );
  }
  const vertical = layout === "vertical";
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout={vertical ? "vertical" : "horizontal"}
        margin={{ top: 8, right: 8, left: vertical ? 80 : 0, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" />
        {vertical ? (
          <>
            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={76} />
          </>
        ) : (
          <>
            <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={50} />
            <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={32} />
          </>
        )}
        <Tooltip />
        <Bar dataKey="value" fill="#0066FF" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function PieSeries({ data }: { data: { name: string; value: number }[] }) {
  if (data.length === 0 || data.every((item) => item.value === 0)) {
    return <p className="py-3 text-center text-sm text-muted-foreground">Sem dados no período.</p>;
  }
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={72} label>
          {data.map((_, index) => (
            <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
