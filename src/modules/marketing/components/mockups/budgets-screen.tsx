import { Plus, Search } from "lucide-react";
import { AppWindow, MockStatus } from "./app-window";

/** Orçamentos (`/app/budgets`) — indicadores, abas de filtro e colunas reais. */

const KPIS = [
  { label: "Total", value: "18" },
  { label: "Aguardando aprovação", value: "07" },
  { label: "Aprovados", value: "09" },
  { label: "Valor total", value: "R$ 96.340" },
];

const TABS = ["Abertos", "Aprovados", "Rejeitados", "Todos"];

const COLUMNS = ["Número", "Paciente", "Data", "Valor", "Status"];

const ROWS = [
  { code: "ORC-0142", patient: "Ana Paula Mendes", date: "12/09/2026", value: "R$ 4.280", status: "Aprovado", tone: "success" as const },
  { code: "ORC-0141", patient: "Felipe Costa", date: "10/09/2026", value: "R$ 1.950", status: "Enviado", tone: "info" as const },
  { code: "ORC-0140", patient: "Juliana Rocha", date: "08/09/2026", value: "R$ 7.640", status: "Parcialmente aprovado", tone: "warning" as const },
  { code: "ORC-0139", patient: "Marcos Vieira", date: "05/09/2026", value: "R$ 880", status: "Rascunho", tone: "neutral" as const },
];

export function BudgetsScreen({ className }: { className?: string }) {
  return (
    <AppWindow active="Pacientes" className={className}>
      <div className="mb-2 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold tracking-[-0.02em] text-foreground">
            Orçamentos
          </p>
          <p className="mt-[2px] truncate text-[8px] text-muted-foreground">
            Propostas clínicas com dente, face e procedimento.
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-md bg-primary px-1.5 py-[3px] text-[7px] font-semibold text-primary-foreground">
          <Plus className="size-[8px]" />
          Novo orçamento
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 @min-[34rem]:grid-cols-4">
        {KPIS.map(({ label, value }) => (
          <div key={label} className="surface-card min-w-0 p-1.5">
            <span className="block truncate text-[7px] font-medium text-muted-foreground">
              {label}
            </span>
            <span className="mt-[1px] block truncate text-[12px] font-semibold tracking-[-0.02em] text-foreground">
              {value}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-1.5 mb-1.5 flex items-center gap-1.5">
        <span className="flex shrink-0 items-center gap-[2px] rounded-md border border-border p-[2px]">
          {TABS.map((tab) => (
            <span
              key={tab}
              className={`rounded-[3px] px-1.5 py-[2px] text-[6px] ${
                tab === "Abertos"
                  ? "bg-primary font-semibold text-primary-foreground"
                  : "text-muted-foreground"
              }`}
            >
              {tab}
            </span>
          ))}
        </span>
        <span className="hidden min-w-0 flex-1 items-center gap-1 rounded-md border border-border bg-input-background px-1.5 py-[3px] text-[7px] text-muted-foreground sm:flex">
          <Search className="size-[8px] shrink-0" />
          <span className="truncate">Buscar por paciente, número ou título</span>
        </span>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="grid grid-cols-[0.9fr_1.3fr_0.8fr_1fr] gap-1 border-b border-border surface-subtle px-2 py-[4px] @min-[34rem]:grid-cols-[0.9fr_1.3fr_0.8fr_0.8fr_1fr]">
          {COLUMNS.map((column, index) => (
            <span
              key={column}
              className={`truncate text-[6px] font-semibold uppercase tracking-wide text-muted-foreground ${
                index === 2 ? "hidden @min-[34rem]:block" : ""
              }`}
            >
              {column}
            </span>
          ))}
        </div>

        {ROWS.map(({ code, patient, date, value, status, tone }) => (
          <div
            key={code}
            className="grid grid-cols-[0.9fr_1.3fr_0.8fr_1fr] items-center gap-1 border-b border-border/60 px-2 py-[5px] last:border-0 @min-[34rem]:grid-cols-[0.9fr_1.3fr_0.8fr_0.8fr_1fr]"
          >
            <span className="truncate font-mono text-[7px] text-primary">{code}</span>
            <span className="truncate text-[7px] text-foreground">{patient}</span>
            <span className="hidden truncate text-[7px] text-muted-foreground @min-[34rem]:block">
              {date}
            </span>
            <span className="truncate text-[7px] font-medium text-foreground">{value}</span>
            <MockStatus tone={tone}>{status}</MockStatus>
          </div>
        ))}
      </div>
    </AppWindow>
  );
}
