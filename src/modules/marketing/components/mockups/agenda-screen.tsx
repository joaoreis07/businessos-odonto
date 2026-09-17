import { CalendarPlus, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { AppWindow } from "./app-window";

/**
 * Agenda (`/app/agenda`) — grade de horários da clínica em intervalos de 30 min,
 * cabeçalho por dia, cor por profissional e rótulos reais da toolbar.
 */

const SLOTS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
];

const DAYS = [
  { label: "seg, 14/09", count: 12 },
  { label: "ter, 15/09", count: 9 },
  { label: "qua, 16/09", count: 11 },
  { label: "qui, 17/09", count: 8 },
  { label: "sex, 18/09", count: 10 },
];

type Slot = {
  day: number;
  start: number;
  span: number;
  time: string;
  patient: string;
  detail: string;
  color: string;
};

const APPOINTMENTS: Slot[] = [
  { day: 1, start: 1, span: 2, time: "08:00", patient: "Ana Paula Mendes", detail: "Restauração", color: "var(--chart-1)" },
  { day: 1, start: 4, span: 2, time: "09:30", patient: "Felipe Costa", detail: "Avaliação", color: "var(--chart-2)" },
  { day: 2, start: 2, span: 3, time: "08:30", patient: "Juliana Rocha", detail: "Canal", color: "var(--chart-5)" },
  { day: 2, start: 6, span: 2, time: "10:30", patient: "Marcos Vieira", detail: "Profilaxia", color: "var(--chart-1)" },
  { day: 3, start: 1, span: 2, time: "08:00", patient: "Carla Nunes", detail: "Clareamento", color: "var(--chart-3)" },
  { day: 3, start: 5, span: 3, time: "10:00", patient: "Rafael Dias", detail: "Extração", color: "var(--chart-2)" },
  { day: 4, start: 3, span: 2, time: "09:00", patient: "Beatriz Alves", detail: "Retorno", color: "var(--chart-1)" },
  { day: 5, start: 2, span: 2, time: "08:30", patient: "Diego Martins", detail: "Ortodontia", color: "var(--chart-5)" },
  { day: 5, start: 6, span: 3, time: "10:30", patient: "Sofia Ramos", detail: "Implante", color: "var(--chart-2)" },
];

export function AgendaScreen({ className }: { className?: string }) {
  return (
    <AppWindow active="Agenda" className={className}>
      <div className="mb-2 flex items-center gap-1.5">
        <span className="shrink-0 rounded-md border border-border px-1.5 py-[3px] text-[8px] font-medium text-foreground">
          Hoje
        </span>
        <span className="flex shrink-0 items-center text-muted-foreground">
          <ChevronLeft className="size-[11px]" />
          <ChevronRight className="size-[11px]" />
        </span>
        <span className="hidden min-w-0 flex-1 items-center gap-1 rounded-md border border-border bg-input-background px-1.5 py-[3px] text-[7px] text-muted-foreground sm:flex">
          <Search className="size-[8px] shrink-0" />
          <span className="truncate">Buscar paciente ou procedimento</span>
        </span>
        <span className="shrink-0 rounded-md border border-border px-1.5 py-[3px] text-[7px] text-muted-foreground">
          Semana
        </span>
        <span className="hidden shrink-0 rounded-md border border-border px-1.5 py-[3px] text-[7px] text-muted-foreground lg:inline">
          Desmarcações
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-1 rounded-md bg-primary px-1.5 py-[3px] text-[7px] font-semibold text-primary-foreground">
          <CalendarPlus className="size-[8px]" />
          Nova consulta
        </span>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="grid grid-cols-[26px_repeat(5,1fr)] border-b border-border surface-subtle">
          <span />
          {DAYS.map(({ label, count }) => (
            <span
              key={label}
              className="min-w-0 border-l border-border px-1 py-[3px] text-center"
            >
              <span className="block truncate text-[7px] font-semibold text-foreground">
                {label}
              </span>
              <span className="block truncate text-[6px] text-muted-foreground">
                {count} consultas
              </span>
            </span>
          ))}
        </div>

        <div
          className="relative grid grid-cols-[26px_repeat(5,1fr)]"
          style={{ gridTemplateRows: `repeat(${SLOTS.length - 1}, 17px)` }}
        >
          {SLOTS.slice(0, -1).map((slot, row) => (
            <span
              key={slot}
              className="border-t border-border/70 pr-1 pt-[1px] text-right font-mono text-[6px] text-muted-foreground"
              style={{ gridRow: row + 1, gridColumn: 1 }}
            >
              {slot}
            </span>
          ))}

          {SLOTS.slice(0, -1).map((slot, row) =>
            DAYS.map((day, col) => (
              <span
                key={`${slot}-${day.label}`}
                className="border-l border-t border-border/70"
                style={{ gridRow: row + 1, gridColumn: col + 2 }}
              />
            )),
          )}

          {APPOINTMENTS.map((item) => (
            <span
              key={`${item.day}-${item.start}`}
              className="z-[1] m-[1px] min-w-0 overflow-hidden rounded-[3px] border-l-2 px-1 py-[2px]"
              style={{
                gridRow: `${item.start} / span ${item.span}`,
                gridColumn: item.day + 1,
                borderLeftColor: item.color,
                background: `color-mix(in srgb, ${item.color} 16%, transparent)`,
              }}
            >
              <span className="block truncate font-mono text-[6px] text-muted-foreground">
                {item.time}
              </span>
              <span className="block truncate text-[7px] font-medium text-foreground">
                {item.patient}
              </span>
              <span className="block truncate text-[6px] text-muted-foreground">
                {item.detail}
              </span>
            </span>
          ))}
        </div>
      </div>
    </AppWindow>
  );
}
