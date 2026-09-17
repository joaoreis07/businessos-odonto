import { CalendarDays, FileText, Users, Wallet } from "lucide-react";
import { AppWindow, MockCard, MockStatus, MOCK_CLINIC } from "./app-window";

/** Painel (`/app`) — saudação, 4 indicadores, Recebimentos e Agenda de hoje. */

const KPIS = [
  {
    label: "Pacientes cadastrados",
    value: "248",
    hint: "↑ 12 este mês",
    icon: Users,
    tone: "bg-brand-50 text-primary",
  },
  {
    label: "Consultas hoje",
    value: "12",
    hint: "Próxima: 14:00",
    icon: CalendarDays,
    tone: "bg-chart-5/10 text-chart-5",
  },
  {
    label: "Orçamentos ativos",
    value: "07",
    hint: "Aguardando aprovação",
    icon: FileText,
    tone: "bg-warning/10 text-warning",
  },
  {
    label: "Recebimentos do mês",
    value: "R$ 38.420",
    hint: "↑ 8% vs mês passado",
    icon: Wallet,
    tone: "bg-success/10 text-success",
  },
];

const REVENUE = [
  { month: "abr", value: 26 },
  { month: "mai", value: 31 },
  { month: "jun", value: 29 },
  { month: "jul", value: 34 },
  { month: "ago", value: 36 },
  { month: "set", value: 38 },
];

const TODAY = [
  { time: "09:00", patient: "Ana Paula Mendes", detail: "Restauração · Dra. Marina Souza", status: "Confirmado", tone: "success" as const },
  { time: "10:30", patient: "Felipe Costa", detail: "Avaliação · Dr. Rafael Lima", status: "Agendado", tone: "info" as const },
  { time: "14:00", patient: "Juliana Rocha", detail: "Canal · Dra. Marina Souza", status: "Na espera", tone: "warning" as const },
];

function RevenueChart() {
  const max = 42;
  const points = REVENUE.map((item, index) => {
    const x = (index / (REVENUE.length - 1)) * 100;
    const y = 100 - (item.value / max) * 100;
    return `${x},${y}`;
  });

  return (
    <div className="min-w-0">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-[54px] w-full" aria-hidden>
        <polygon points={`0,100 ${points.join(" ")} 100,100`} fill="var(--brand-50)" />
        <polyline
          points={points.join(" ")}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="mt-1 flex justify-between text-[6px] text-muted-foreground">
        {REVENUE.map((item) => (
          <span key={item.month}>{item.month}</span>
        ))}
      </div>
    </div>
  );
}

export function DashboardScreen({ className }: { className?: string }) {
  return (
    <AppWindow active="Painel" className={className}>
      <div className="mb-2 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold tracking-[-0.02em] text-foreground">
            Olá, Marina 👋
          </p>
          <p className="mt-[2px] truncate text-[8px] text-muted-foreground">
            Aqui está o resumo de {MOCK_CLINIC} hoje.
          </p>
        </div>
        <span className="hidden shrink-0 items-center gap-1 rounded-full border border-border px-2 py-[3px] text-[7px] text-muted-foreground sm:inline-flex">
          <CalendarDays className="size-[8px]" />
          14 de setembro de 2026
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 @min-[34rem]:grid-cols-4">
        {KPIS.map(({ label, value, hint, icon: Icon, tone }) => (
          <div key={label} className="surface-card flex min-w-0 items-center gap-1.5 p-1.5">
            <span className={`grid size-[19px] shrink-0 place-items-center rounded-full ${tone}`}>
              <Icon className="size-[10px]" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[7px] font-medium text-muted-foreground">
                {label}
              </span>
              <span className="mt-[1px] block truncate text-[11px] font-semibold tracking-[-0.02em] text-foreground">
                {value}
              </span>
              <span className="block truncate text-[6px] text-muted-foreground">{hint}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="mt-1.5 grid gap-1.5 @min-[34rem]:grid-cols-[1.15fr_1fr]">
        <MockCard title="Recebimentos" aside="6 meses">
          <RevenueChart />
        </MockCard>

        <MockCard title="Agenda de hoje" aside="Ver agenda completa">
          <div className="space-y-[3px]">
            {TODAY.map(({ time, patient, detail, status, tone }) => (
              <div key={time} className="flex min-w-0 items-center gap-1.5">
                <span className="shrink-0 font-mono text-[8px] font-semibold text-primary">
                  {time}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[8px] text-foreground">{patient}</span>
                  <span className="block truncate text-[6px] text-muted-foreground">{detail}</span>
                </span>
                <MockStatus tone={tone}>{status}</MockStatus>
              </div>
            ))}
          </div>
        </MockCard>
      </div>
    </AppWindow>
  );
}
