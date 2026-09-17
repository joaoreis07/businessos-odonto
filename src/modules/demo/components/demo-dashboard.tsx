"use client";

import Link from "next/link";
import { CalendarDays, FileText, Users, Wallet } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/shared/components/page-header";
import { SectionCard } from "@/shared/components/section-card";
import { StatCard } from "@/shared/components/stat-card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/shared/components/ui/chart";
import { STATUS_META } from "@/modules/agenda/utils/agenda.utils";
import { cn } from "@/shared/lib/utils";
import { greetingGivenName } from "@/shared/lib/display-name";
import {
  DEMO_CLINIC,
  DEMO_MONTHLY_SERIES,
  DEMO_TODAY_LABEL,
  DEMO_TOP_PROCEDURES,
  moneyBrl,
} from "../data";
import { useDemoStore } from "../store";

const chartConfig = {
  received: { label: "Recebimentos", color: "var(--primary)" },
};

const financeConfig = {
  received: { label: "Recebido", color: "#0066ff" },
  toReceive: { label: "A receber", color: "#10b981" },
  overdue: { label: "Atrasado", color: "#ef4444" },
};

export function DemoDashboard() {
  const { clinicName, userName, patients, appointments, budgets, finance } = useDemoStore();
  const firstName = greetingGivenName(userName);
  const today = appointments.filter((item) => item.weekOffset === 0 && item.day === 1 && item.status !== "CANCELED");
  const weekCounts = [1, 2, 3, 4, 5, 6, 7].map((day, index) => ({
    label: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"][index],
    date: 13 + day,
    count:
      day <= 5
        ? appointments.filter((item) => item.weekOffset === 0 && item.day === day && item.status !== "CANCELED").length
        : 0,
  }));
  const weekMax = Math.max(1, ...weekCounts.map((day) => day.count));
  const weekTotal = weekCounts.reduce((sum, day) => sum + day.count, 0);
  const procedureMax = Math.max(1, ...DEMO_TOP_PROCEDURES.map((item) => item.count));
  const receivedDelta = Math.round(
    ((DEMO_MONTHLY_SERIES[5].received - DEMO_MONTHLY_SERIES[4].received) / DEMO_MONTHLY_SERIES[4].received) *
      100,
  );
  const openBudgets = budgets.filter(
    (row) => row.status === "DRAFT" || row.status === "SENT" || row.status === "PARTIALLY_APPROVED",
  ).length;
  const financeSlices = [
    { key: "received", name: "Recebido", value: finance.received, color: "#0066ff" },
    { key: "toReceive", name: "A receber", value: finance.open, color: "#10b981" },
    { key: "overdue", name: "Atrasado", value: finance.overdue, color: "#ef4444" },
  ];

  return (
    <div className="min-w-0 space-y-4">
      <PageHeader
        title={`Olá, ${firstName} 👋`}
        description={`Aqui está o resumo de ${clinicName} hoje.`}
        actions={
          <span className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground">
            <CalendarDays className="size-4 shrink-0 text-primary" />
            <span className="whitespace-normal sm:whitespace-nowrap">{DEMO_TODAY_LABEL}</span>
          </span>
        }
      />

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Pacientes cadastrados"
          value={String(patients.length)}
          hint={<span className="text-primary">↑ {patients.filter((patient) => !patient.lastVisit).length || 1} este mês</span>}
          href="/demonstracao/pacientes"
          icon={Users}
          tone="primary"
          size="compact"
        />
        <StatCard
          label="Consultas hoje"
          value={String(today.length)}
          hint="Próxima: 09:00"
          href="/demonstracao/agenda"
          icon={CalendarDays}
          tone="info"
          size="compact"
        />
        <StatCard
          label="Orçamentos ativos"
          value={String(openBudgets).padStart(2, "0")}
          hint="Aguardando aprovação"
          href="/demonstracao/orcamentos"
          icon={FileText}
          tone="warning"
          size="compact"
        />
        <StatCard
          label="Recebimentos do mês"
          value={moneyBrl.format(finance.received)}
          hint={<span className="text-primary">↑ {receivedDelta}% vs mês passado</span>}
          href="/demonstracao/financeiro"
          icon={Wallet}
          tone="success"
          size="compact"
        />
      </section>

      <section className="grid gap-3 md:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <SectionCard
          className="min-w-0 md:col-span-2 lg:col-span-1"
          title="Recebimentos"
          description="Valores realmente recebidos nos últimos 6 meses."
          action={
            <span className="rounded-md border border-border bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
              6 meses
            </span>
          }
        >
          <ChartContainer config={chartConfig} className="aspect-auto h-56 w-full min-w-0 sm:h-52">
            <AreaChart data={DEMO_MONTHLY_SERIES} margin={{ left: 0, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} className="text-xs" />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={52}
                className="text-xs"
                tickFormatter={(value: number) =>
                  value >= 1000
                    ? `R$ ${(value / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}k`
                    : `R$ ${value}`
                }
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                type="monotone"
                dataKey="received"
                stroke="var(--color-received)"
                strokeWidth={2}
                fill="var(--color-received)"
                fillOpacity={0.12}
              />
            </AreaChart>
          </ChartContainer>
        </SectionCard>

        <SectionCard className="min-w-0" title="Top procedimentos">
          <ul className="space-y-3">
            {DEMO_TOP_PROCEDURES.map((item, index) => (
              <li key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-50 text-[11px] font-semibold text-primary">
                      {index + 1}
                    </span>
                    <span className="truncate text-sm text-foreground">{item.name}</span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">{item.count}</span>
                </div>
                <span className="block h-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${Math.round((item.count / procedureMax) * 100)}%` }}
                  />
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard className="min-w-0" title="Consultas da semana" description={`${weekTotal} no total`}>
          <ul className="space-y-2">
            {weekCounts.map((day) => (
              <li key={day.label} className="flex items-center gap-3">
                <span className="w-14 shrink-0 text-sm text-muted-foreground">
                  {day.label} {String(day.date).padStart(2, "0")}
                </span>
                <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-primary/80"
                    style={{ width: `${Math.round((day.count / weekMax) * 100)}%` }}
                  />
                </span>
                <span className="w-5 shrink-0 text-right text-sm font-semibold tabular-nums text-foreground">
                  {day.count}
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </section>

      <section className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <SectionCard
          className="min-w-0"
          title="Agenda de hoje"
          footerHref="/demonstracao/agenda"
          footerLabel="Ver agenda completa"
        >
          <ul className="-mx-1 space-y-0.5">
            {today.map((item) => (
              <li key={item.id}>
                <Link
                  href="/demonstracao/agenda"
                  className="flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 transition hover:bg-muted"
                >
                  <span className="w-11 shrink-0 text-sm font-semibold tabular-nums text-primary">{item.time}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">{item.patientName}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {item.procedure} · {item.professionalName}
                    </span>
                  </span>
                  <span className={cn("status-pill shrink-0", STATUS_META[item.status].tone)}>
                    {STATUS_META[item.status].label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          className="min-w-0"
          title="Resumo financeiro (mês)"
          footerHref="/demonstracao/financeiro"
          footerLabel="Ver detalhes financeiros"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative mx-auto size-[148px] shrink-0 sm:mx-0">
              <ChartContainer config={financeConfig} className="aspect-square !aspect-square size-[148px]">
                <PieChart>
                  <Pie
                    data={financeSlices}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={46}
                    outerRadius={66}
                    strokeWidth={0}
                  >
                    {financeSlices.map((slice) => (
                      <Cell key={slice.key} fill={slice.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                </PieChart>
              </ChartContainer>
            </div>
            <ul className="min-w-0 flex-1 space-y-2">
              {financeSlices.map((slice) => (
                <li key={slice.key} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: slice.color }} />
                    <span className="truncate text-muted-foreground">{slice.name}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">{moneyBrl.format(slice.value)}</span>
                </li>
              ))}
            </ul>
          </div>
        </SectionCard>

        <SectionCard
          className="min-w-0"
          title="Clínica"
          description={clinicName}
          footerHref="/demonstracao/configuracoes"
          footerLabel="Abrir configurações"
        >
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Plano</dt>
              <dd className="font-medium">{DEMO_CLINIC.planLabel}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Administrador</dt>
              <dd className="truncate font-medium">{userName}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Pacientes</dt>
              <dd className="font-medium">{patients.length}</dd>
            </div>
          </dl>
        </SectionCard>
      </section>
    </div>
  );
}
