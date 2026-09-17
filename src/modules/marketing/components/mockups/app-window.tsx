import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Building2,
  CalendarDays,
  FileBarChart,
  LayoutDashboard,
  MessageCircle,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";

/**
 * Réplica reduzida do shell real (`src/modules/app-shell`) para a landing.
 * Menu, rótulos, cores e ordem seguem `APP_NAV_GROUPS` — nada é inventado aqui.
 */

export const MOCK_CLINIC = "Clínica Vida Odonto";

export type MockNavLabel =
  | "Painel"
  | "Agenda"
  | "Pacientes"
  | "Relatórios"
  | "Comunicações"
  | "Configurações";

const NAV: { label: MockNavLabel; icon: LucideIcon }[] = [
  { label: "Painel", icon: LayoutDashboard },
  { label: "Agenda", icon: CalendarDays },
  { label: "Pacientes", icon: Users },
  { label: "Relatórios", icon: FileBarChart },
  { label: "Comunicações", icon: MessageCircle },
  { label: "Configurações", icon: Settings },
];

function ToothMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 2C9.2 2 7.2 3.8 6.6 6.3C6.1 8.5 6 10.4 6.4 12.5C6.8 14.6 7.6 16.5 8.6 18.2C9.2 19.3 10.4 20.5 12 20.5C13.6 20.5 14.8 19.3 15.4 18.2C16.4 16.5 17.2 14.6 17.6 12.5C18 10.4 17.9 8.5 17.4 6.3C16.8 3.8 14.8 2 12 2ZM12 7.2C12.8 7.2 13.4 7.8 13.4 8.6C13.4 9.4 12.8 10 12 10C11.2 10 10.6 9.4 10.6 8.6C10.6 7.8 11.2 7.2 12 7.2Z" />
    </svg>
  );
}

export function AppWindow({
  active,
  children,
  className,
}: {
  active: MockNavLabel;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "min-w-0 overflow-hidden rounded-lg border border-border bg-background shadow-[0_20px_48px_-28px_rgba(0,0,0,0.72)]",
        className,
      )}
    >
      <div className="flex min-w-0">
        <aside className="hidden w-[126px] shrink-0 flex-col gap-[2px] border-r border-sidebar-border bg-sidebar p-2 md:flex">
          <div className="mb-2 flex items-center gap-1.5 px-1 py-1">
            <ToothMark className="size-[15px] shrink-0 text-white" />
            <span className="min-w-0 leading-none">
              <span className="block text-[9px] font-semibold tracking-[-0.02em] text-white">
                BusinessOS
              </span>
              <span className="mt-[2px] block text-[6px] font-semibold uppercase tracking-[0.16em] text-brand-500">
                Odonto
              </span>
            </span>
          </div>

          {NAV.map(({ label, icon: Icon }) => (
            <span
              key={label}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-1.5 py-[6px] text-[9px]",
                label === active
                  ? "bg-primary font-semibold text-white"
                  : "text-sidebar-foreground",
              )}
            >
              <Icon className="size-[11px] shrink-0" strokeWidth={1.6} />
              <span className="truncate">{label}</span>
            </span>
          ))}
        </aside>

        <div className="@container min-w-0 flex-1">
          <div className="flex h-[30px] items-center gap-2 border-b border-border bg-card px-2.5">
            <span className="hidden min-w-0 flex-1 items-center gap-1.5 rounded-md border border-border bg-input-background px-2 py-[3px] text-[8px] text-muted-foreground sm:flex">
              <Search className="size-[9px] shrink-0" />
              <span className="truncate">Buscar pacientes, páginas e ações...</span>
              <kbd className="ml-auto shrink-0 rounded border border-border px-1 text-[7px]">
                Ctrl K
              </kbd>
            </span>
            <span className="flex min-w-0 items-center gap-1 text-[8px] text-muted-foreground">
              <Building2 className="size-[9px] shrink-0" />
              <span className="truncate">{MOCK_CLINIC}</span>
            </span>
            <Bell className="ml-auto size-[10px] shrink-0 text-muted-foreground sm:ml-0" />
            <span className="grid size-[17px] shrink-0 place-items-center rounded-full bg-brand-50 text-[7px] font-semibold text-primary">
              MS
            </span>
          </div>

          <div className="min-w-0 bg-background p-2.5">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Card padrão do produto (`.surface-card`) em escala de mockup. */
export function MockCard({
  title,
  aside,
  children,
  className,
}: {
  title?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("surface-card min-w-0 p-2", className)}>
      {title ? (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="truncate text-[9px] font-semibold text-foreground">{title}</span>
          {aside ? (
            <span className="shrink-0 text-[7px] text-muted-foreground">{aside}</span>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}

const STATUS_CLASS = {
  success: "status-success",
  warning: "status-warning",
  danger: "status-danger",
  info: "status-info",
  neutral: "status-neutral",
} as const;

/** Pílula de status idêntica à das tabelas do produto. */
export function MockStatus({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: keyof typeof STATUS_CLASS;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-1.5 py-[1px] text-[7px] font-semibold",
        STATUS_CLASS[tone],
      )}
    >
      {children}
    </span>
  );
}
