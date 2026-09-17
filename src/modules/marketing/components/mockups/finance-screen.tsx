import { Search } from "lucide-react";
import { AppWindow, MockStatus } from "./app-window";

/**
 * Financeiro da clínica (`/app/finance`) — recebíveis, parcelas e saldo.
 * Nada aqui representa a assinatura do BusinessOS (billing é outra tela).
 */

const KPIS = [
  { label: "Total", value: "R$ 96.340", hint: "Contratado" },
  { label: "Recebido", value: "R$ 58.120", hint: "" },
  { label: "Em aberto", value: "R$ 31.480", hint: "" },
  { label: "Atrasado", value: "R$ 6.740", hint: "" },
];

const TABS = ["Todos", "Em aberto", "Pagos", "Atrasados"];

const COLUMNS = ["Paciente", "Descrição", "Parcela", "Vencimento", "Valor", "Forma", "Status"];

const ROWS = [
  { patient: "Ana Paula Mendes", desc: "ORC-0142 · Reabilitação", part: "2/6", due: "20/09/2026", value: "R$ 713", method: "PIX", status: "Pago", tone: "success" as const },
  { patient: "Felipe Costa", desc: "ORC-0141 · Avaliação", part: "1/3", due: "25/09/2026", value: "R$ 650", method: "Crédito", status: "Aberto", tone: "info" as const },
  { patient: "Juliana Rocha", desc: "ORC-0140 · Endodontia", part: "3/8", due: "02/09/2026", value: "R$ 955", method: "Boleto", status: "Atrasado", tone: "danger" as const },
  { patient: "Marcos Vieira", desc: "ORC-0139 · Profilaxia", part: "1/1", due: "28/09/2026", value: "R$ 880", method: "Débito", status: "Aberto", tone: "info" as const },
];

export function FinanceScreen({ className }: { className?: string }) {
  return (
    <AppWindow active="Painel" className={className}>
      <div className="mb-2 min-w-0">
        <p className="truncate text-[12px] font-semibold tracking-[-0.02em] text-foreground">
          Financeiro
        </p>
        <p className="mt-[2px] truncate text-[8px] text-muted-foreground">
          Recebíveis, parcelas e saldo da clínica.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1.5 @min-[34rem]:grid-cols-4">
        {KPIS.map(({ label, value, hint }) => (
          <div key={label} className="surface-card min-w-0 p-1.5">
            <span className="block truncate text-[7px] font-medium text-muted-foreground">
              {label}
            </span>
            <span className="mt-[1px] block truncate text-[12px] font-semibold tracking-[-0.02em] text-foreground">
              {value}
            </span>
            {hint ? (
              <span className="block truncate text-[6px] text-muted-foreground">{hint}</span>
            ) : null}
          </div>
        ))}
      </div>

      <div className="mt-1.5 mb-1.5 flex items-center gap-1.5">
        <span className="flex shrink-0 items-center gap-[2px] rounded-md border border-border p-[2px]">
          {TABS.map((tab) => (
            <span
              key={tab}
              className={`rounded-[3px] px-1.5 py-[2px] text-[6px] ${
                tab === "Todos"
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
          <span className="truncate">Paciente, lançamento ou orçamento</span>
        </span>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="grid grid-cols-[1.2fr_0.5fr_0.9fr_0.8fr_0.8fr] gap-1 border-b border-border surface-subtle px-2 py-[4px] @min-[40rem]:grid-cols-[1.2fr_1.4fr_0.5fr_0.9fr_0.8fr_0.7fr_0.8fr]">
          {COLUMNS.map((column, index) => (
            <span
              key={column}
              className={`truncate text-[6px] font-semibold uppercase tracking-wide text-muted-foreground ${
                index === 1 || index === 5 ? "hidden @min-[40rem]:block" : ""
              }`}
            >
              {column}
            </span>
          ))}
        </div>

        {ROWS.map(({ patient, desc, part, due, value, method, status, tone }) => (
          <div
            key={patient}
            className="grid grid-cols-[1.2fr_0.5fr_0.9fr_0.8fr_0.8fr] items-center gap-1 border-b border-border/60 px-2 py-[5px] last:border-0 @min-[40rem]:grid-cols-[1.2fr_1.4fr_0.5fr_0.9fr_0.8fr_0.7fr_0.8fr]"
          >
            <span className="truncate text-[7px] text-foreground">{patient}</span>
            <span className="hidden truncate text-[7px] text-muted-foreground @min-[40rem]:block">
              {desc}
            </span>
            <span className="truncate font-mono text-[7px] text-muted-foreground">{part}</span>
            <span className="truncate text-[7px] text-muted-foreground">{due}</span>
            <span className="truncate text-[7px] font-medium text-foreground">{value}</span>
            <span className="hidden truncate text-[7px] text-muted-foreground @min-[40rem]:block">
              {method}
            </span>
            <MockStatus tone={tone}>{status}</MockStatus>
          </div>
        ))}

        <div className="flex items-center justify-between gap-2 border-t border-border surface-subtle px-2 py-[4px]">
          <span className="text-[6px] text-muted-foreground">Saldo em aberto</span>
          <span className="text-[8px] font-semibold text-foreground">R$ 31.480</span>
        </div>
      </div>
    </AppWindow>
  );
}
