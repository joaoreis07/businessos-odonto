import { Plus } from "lucide-react";
import { AppWindow, MockStatus } from "./app-window";

/**
 * Tratamentos (`/app/treatment-plans`) — plano clínico com dentes em FDI,
 * faces compactas (`formatToothRefsCompact`), progresso e status reais dos itens.
 */

const METRICS = [
  { label: "Total", value: "06" },
  { label: "Pendentes", value: "02" },
  { label: "Em andamento", value: "01" },
  { label: "Realizados", value: "03" },
];

const ITEMS = [
  { procedure: "Restauração em resina", teeth: "16 (OD)", status: "Realizado", tone: "success" as const },
  { procedure: "Tratamento endodôntico", teeth: "26 (OM)", status: "Em andamento", tone: "info" as const },
  { procedure: "Coroa metalocerâmica", teeth: "36 (OL)", status: "Agendado", tone: "info" as const },
  { procedure: "Profilaxia", teeth: "46 (O)", status: "Pendente", tone: "warning" as const },
];

export function TreatmentsScreen({ className }: { className?: string }) {
  return (
    <AppWindow active="Pacientes" className={className}>
      <div className="mb-2 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold tracking-[-0.02em] text-foreground">
            Tratamentos
          </p>
          <p className="mt-[2px] truncate text-[8px] text-muted-foreground">
            Planos clínicos, dentes, faces e progresso.
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-md bg-primary px-1.5 py-[3px] text-[7px] font-semibold text-primary-foreground">
          <Plus className="size-[8px]" />
          Novo plano
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {METRICS.map(({ label, value }) => (
          <div key={label} className="surface-card min-w-0 p-1.5">
            <span className="block truncate text-[7px] font-medium text-muted-foreground">
              {label}
            </span>
            <span className="mt-[1px] block text-[12px] font-semibold tracking-[-0.02em] text-foreground">
              {value}
            </span>
          </div>
        ))}
      </div>

      <div className="surface-card mt-1.5 p-2">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0">
            <span className="block truncate text-[9px] font-semibold text-foreground">
              Reabilitação oral
            </span>
            <span className="block truncate text-[7px] text-muted-foreground">
              Ana Paula Mendes · Dra. Marina Souza
            </span>
          </span>
          <MockStatus tone="info">Em andamento</MockStatus>
        </div>

        <div className="mt-1.5 flex items-center gap-1.5">
          <span className="h-[4px] min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
            <span className="block h-full w-1/2 rounded-full bg-primary" />
          </span>
          <span className="shrink-0 font-mono text-[7px] text-muted-foreground">3/6 · 50%</span>
        </div>

        <div className="mt-1.5 space-y-[3px] border-t border-border pt-1.5">
          {ITEMS.map(({ procedure, teeth, status, tone }) => (
            <div key={procedure} className="flex min-w-0 items-center gap-1.5">
              <span className="min-w-0 flex-1 truncate text-[7px] text-foreground">
                {procedure}
              </span>
              <span className="shrink-0 font-mono text-[7px] text-muted-foreground">{teeth}</span>
              <MockStatus tone={tone}>{status}</MockStatus>
            </div>
          ))}
        </div>

        <div className="mt-1.5 flex justify-end">
          <span className="rounded-md border border-border px-1.5 py-[3px] text-[6px] text-muted-foreground">
            Criar orçamento (2)
          </span>
        </div>
      </div>
    </AppWindow>
  );
}
