"use client";

import { useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { CalendarDays, CircleDollarSign, FileText, Users, Wallet } from "lucide-react";
import { NivoraMainContent } from "@/modules/app-shell/components/nivora-main-content";
import { PageHeader } from "@/shared/components/page-header";
import { SectionCard } from "@/shared/components/section-card";
import { StatCard } from "@/shared/components/stat-card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/shared/components/ui/chart";
import { cn } from "@/shared/lib/utils";
import {
  DEMO_MONTHLY_SERIES,
  DEMO_TOP_PROCEDURES,
  DEMO_WEEK_COUNTS,
  moneyBrl,
} from "../data";
import { useDemoStore } from "../store";

const TABS = [
  { id: "overview", label: "Visão geral" },
  { id: "financeiro", label: "Financeiro" },
  { id: "atendimentos", label: "Atendimentos" },
  { id: "pacientes", label: "Pacientes" },
  { id: "procedimentos", label: "Procedimentos" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const receiptsConfig = { received: { label: "Recebimentos", color: "var(--primary)" } };
const appointmentsConfig = { appointments: { label: "Consultas", color: "var(--chart-2)" } };

export function DemoReports() {
  const { finance, patients, appointments } = useDemoStore();
  const [tab, setTab] = useState<TabId>("overview");
  const weekSeries = DEMO_WEEK_COUNTS.map((day, index) => ({
    label: day.label,
    appointments:
      index < 5
        ? appointments.filter((item) => item.weekOffset === 0 && item.day === index + 1 && item.status !== "CANCELED")
            .length
        : 0,
  }));
  const billed = finance.total;

  function share(value: number) {
    return `${Math.round((value / billed) * 100)}%`;
  }

  return (
    <NivoraMainContent className="min-w-0">
      <PageHeader title="Relatórios" description="Acompanhe os principais indicadores da sua clínica." />

      <nav className="surface-card min-w-0 p-1.5">
        <div className="flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center rounded-lg px-3.5 py-2 text-sm font-medium transition md:min-h-8",
                tab === item.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {tab === "overview" || tab === "financeiro" ? (
        <section className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Contratado"
            value={moneyBrl.format(finance.total)}
            icon={CircleDollarSign}
            tone="primary"
            size="compact"
          />
          <StatCard
            label="Recebido"
            value={moneyBrl.format(finance.received)}
            hint={share(finance.received)}
            icon={Wallet}
            tone="success"
            size="compact"
          />
          <StatCard
            label="Em aberto"
            value={moneyBrl.format(finance.open)}
            hint={share(finance.open)}
            icon={FileText}
            tone="warning"
            size="compact"
          />
          <StatCard
            label="Atrasado"
            value={moneyBrl.format(finance.overdue)}
            hint={share(finance.overdue)}
            icon={CalendarDays}
            tone="danger"
            size="compact"
          />
        </section>
      ) : null}

      {tab === "overview" || tab === "atendimentos" || tab === "pacientes" ? (
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <StatCard
            label="Pacientes cadastrados"
            value={String(patients.length)}
            icon={Users}
            tone="primary"
            size="compact"
          />
          <StatCard
            label="Consultas hoje"
            value={String(
              appointments.filter((item) => item.weekOffset === 0 && item.day === 1 && item.status !== "CANCELED")
                .length,
            )}
            icon={CalendarDays}
            tone="info"
            size="compact"
          />
        </section>
      ) : null}

      {tab === "overview" || tab === "financeiro" ? (
        <SectionCard title="Recebimentos" description="Valores realmente recebidos nos últimos 6 meses.">
          <ChartContainer config={receiptsConfig} className="aspect-auto h-56 w-full min-w-0">
            <AreaChart data={DEMO_MONTHLY_SERIES} margin={{ left: 0, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} className="text-xs" />
              <YAxis tickLine={false} axisLine={false} width={52} className="text-xs" />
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
      ) : null}

      {tab === "overview" || tab === "atendimentos" ? (
        <SectionCard title="Atendimentos da semana">
          <ChartContainer config={appointmentsConfig} className="aspect-auto h-56 w-full min-w-0">
            <BarChart data={weekSeries}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} className="text-xs" />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} className="text-xs" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="appointments" fill="var(--color-appointments)" radius={4} />
            </BarChart>
          </ChartContainer>
        </SectionCard>
      ) : null}

      {tab === "procedimentos" || tab === "overview" ? (
        <SectionCard title="Procedimentos">
          <ul className="space-y-3">
            {DEMO_TOP_PROCEDURES.map((item) => (
              <li key={item.name} className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate text-foreground">{item.name}</span>
                <span className="font-semibold tabular-nums">{item.count}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      ) : null}
    </NivoraMainContent>
  );
}
