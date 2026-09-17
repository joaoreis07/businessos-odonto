import { Filter, Search, UserPlus } from "lucide-react";
import { AppWindow, MockStatus } from "./app-window";

/** Pacientes (`/app/patients`) — indicadores, busca e tabela com as colunas reais. */

const KPIS = [
  { label: "Total de pacientes", value: "248" },
  { label: "Novos este mês", value: "12" },
  { label: "Aniversariantes do mês", value: "09" },
  { label: "Inativos", value: "17" },
];

const COLUMNS = ["Paciente", "Nascimento", "Telefone", "Última consulta", "Status"];

const ROWS = [
  { name: "Ana Paula Mendes", birth: "12/03/1988", phone: "(11) 98812-4410", last: "02/09/2026", status: "Ativo", tone: "success" as const },
  { name: "Felipe Costa", birth: "27/07/1995", phone: "(11) 99640-2231", last: "28/08/2026", status: "Ativo", tone: "success" as const },
  { name: "Juliana Rocha", birth: "05/11/1979", phone: "(11) 97712-8890", last: "19/08/2026", status: "Ativo", tone: "success" as const },
  { name: "Marcos Vieira", birth: "30/01/1966", phone: "(11) 98105-7734", last: "11/04/2026", status: "Inativo", tone: "neutral" as const },
];

export function PatientsScreen({ className }: { className?: string }) {
  return (
    <AppWindow active="Pacientes" className={className}>
      <div className="mb-2 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold tracking-[-0.02em] text-foreground">
            Pacientes
          </p>
          <p className="mt-[2px] truncate text-[8px] text-muted-foreground">
            Gerencie seus pacientes de forma rápida e organizada.
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-md bg-primary px-1.5 py-[3px] text-[7px] font-semibold text-primary-foreground">
          <UserPlus className="size-[8px]" />
          Novo paciente
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 @min-[34rem]:grid-cols-4">
        {KPIS.map(({ label, value }) => (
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

      <div className="mt-1.5 mb-1.5 flex items-center gap-1.5">
        <span className="flex min-w-0 flex-1 items-center gap-1 rounded-md border border-border bg-input-background px-1.5 py-[3px] text-[7px] text-muted-foreground">
          <Search className="size-[8px] shrink-0" />
          <span className="truncate">Buscar por nome, CPF ou telefone</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 rounded-md border border-border px-1.5 py-[3px] text-[7px] text-muted-foreground">
          <Filter className="size-[8px]" />
          Filtros
        </span>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="grid grid-cols-[1.4fr_1.2fr_1fr_0.8fr] gap-1 border-b border-border surface-subtle px-2 py-[4px] @min-[34rem]:grid-cols-[1.4fr_1fr_1.2fr_1fr_0.8fr]">
          {COLUMNS.map((column, index) => (
            <span
              key={column}
              className={`truncate text-[6px] font-semibold uppercase tracking-wide text-muted-foreground ${
                index === 1 ? "hidden @min-[34rem]:block" : ""
              }`}
            >
              {column}
            </span>
          ))}
        </div>

        {ROWS.map(({ name, birth, phone, last, status, tone }) => (
          <div
            key={name}
            className="grid grid-cols-[1.4fr_1.2fr_1fr_0.8fr] items-center gap-1 border-b border-border/60 px-2 py-[5px] last:border-0 @min-[34rem]:grid-cols-[1.4fr_1fr_1.2fr_1fr_0.8fr]"
          >
            <span className="flex min-w-0 items-center gap-1">
              <span className="grid size-[14px] shrink-0 place-items-center rounded-full bg-brand-50 text-[6px] font-semibold text-primary">
                {name.charAt(0)}
              </span>
              <span className="truncate text-[7px] text-foreground">{name}</span>
            </span>
            <span className="hidden truncate text-[7px] text-muted-foreground @min-[34rem]:block">
              {birth}
            </span>
            <span className="truncate text-[7px] text-muted-foreground">{phone}</span>
            <span className="truncate text-[7px] text-muted-foreground">{last}</span>
            <MockStatus tone={tone}>{status}</MockStatus>
          </div>
        ))}
      </div>
    </AppWindow>
  );
}
