"use client";

import { useMemo, useState } from "react";
import { CalendarPlus, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { STATUS_META } from "@/modules/agenda/utils/agenda.utils";
import { cn } from "@/shared/lib/utils";
import { notifyDemoBlocked } from "../blocked";
import {
  DEMO_AGENDA_DAYS,
  DEMO_AGENDA_SLOTS,
  DEMO_APPOINTMENTS,
  DEMO_PROFESSIONALS,
} from "../data";

export function DemoAgenda() {
  const [view, setView] = useState<"day" | "week">("week");
  const [query, setQuery] = useState("");

  const appointments = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DEMO_APPOINTMENTS;
    return DEMO_APPOINTMENTS.filter(
      (item) =>
        item.patientName.toLowerCase().includes(q) || item.procedure.toLowerCase().includes(q),
    );
  }, [query]);

  const visible = view === "day" ? appointments.filter((item) => item.day === 1) : appointments;
  const days = view === "day" ? [DEMO_AGENDA_DAYS[0]] : DEMO_AGENDA_DAYS;
  const slots = DEMO_AGENDA_SLOTS.slice(0, -1);

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" className="min-h-10 sm:min-h-8" onClick={() => setView("day")}>
            Hoje
          </Button>
          <span className="flex items-center text-muted-foreground">
            <button
              type="button"
              className="grid size-10 place-items-center rounded-lg hover:bg-muted sm:size-8"
              aria-label="Período anterior"
              onClick={() => notifyDemoBlocked("Navegar na agenda")}
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-lg hover:bg-muted sm:size-8"
              aria-label="Próximo período"
              onClick={() => notifyDemoBlocked("Navegar na agenda")}
            >
              <ChevronRight className="size-4" />
            </button>
          </span>
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar paciente ou procedimento"
              className="h-10 pl-8 lg:h-9"
              aria-label="Buscar paciente ou procedimento"
            />
          </div>
          <div className="flex rounded-lg border border-border p-0.5">
            {(["day", "week"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setView(item)}
                className={cn(
                  "min-h-10 rounded-md px-3 text-sm font-medium sm:min-h-8",
                  view === item ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item === "day" ? "Dia" : "Semana"}
              </button>
            ))}
          </div>
        </div>
        <Button
          type="button"
          className="ml-auto min-h-10 sm:min-h-8"
          onClick={() => notifyDemoBlocked("Nova consulta")}
        >
          <CalendarPlus className="size-4" />
          Nova consulta
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {DEMO_PROFESSIONALS.map((pro) => (
          <span key={pro.id} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-2.5 rounded-full" style={{ background: pro.color }} aria-hidden />
            {pro.name}
          </span>
        ))}
      </div>

      <div className="surface-card min-w-0 overflow-hidden">
        <div className="min-w-0 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
          <div
            className="min-w-[42rem]"
            style={{
              display: "grid",
              gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(0, 1fr))`,
            }}
          >
            <div className="border-b border-border surface-subtle" />
            {days.map((day) => (
              <div key={day.label} className="border-b border-l border-border surface-subtle px-2 py-2 text-center">
                <p className="truncate text-sm font-semibold text-foreground">{day.label}</p>
                <p className="truncate text-xs text-muted-foreground">{day.count} consultas</p>
              </div>
            ))}

            <div
              className="relative col-span-full grid"
              style={{
                gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${slots.length}, 2.75rem)`,
              }}
            >
              {slots.map((slot, row) => (
                <span
                  key={slot}
                  className="border-t border-border/70 pr-2 pt-1 text-right font-mono text-[11px] text-muted-foreground"
                  style={{ gridRow: row + 1, gridColumn: 1 }}
                >
                  {slot}
                </span>
              ))}
              {slots.map((slot, row) =>
                days.map((day, col) => (
                  <button
                    key={`${slot}-${day.label}`}
                    type="button"
                    aria-label={`Horário ${slot} em ${day.label}`}
                    className="border-l border-t border-border/70 hover:bg-muted/40"
                    style={{ gridRow: row + 1, gridColumn: col + 2 }}
                    onClick={() => notifyDemoBlocked("Nova consulta")}
                  />
                )),
              )}
              {visible.map((item) => {
                const col = view === "day" ? 1 : item.day;
                const pro = DEMO_PROFESSIONALS.find((row) => row.id === item.professionalId);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => notifyDemoBlocked("Alterar consulta")}
                    className="z-[1] m-0.5 min-w-0 overflow-hidden rounded-md border-l-2 px-1.5 py-1 text-left"
                    style={{
                      gridRow: `${item.start} / span ${item.span}`,
                      gridColumn: col + 1,
                      borderLeftColor: pro?.color ?? "var(--primary)",
                      background: `color-mix(in srgb, ${pro?.color ?? "var(--primary)"} 16%, transparent)`,
                    }}
                  >
                    <span className="block truncate font-mono text-[11px] text-muted-foreground">{item.time}</span>
                    <span className="block truncate text-xs font-medium text-foreground">{item.patientName}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">{item.procedure}</span>
                    <span className={cn("status-pill mt-1", STATUS_META[item.status].tone)}>
                      {STATUS_META[item.status].label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
