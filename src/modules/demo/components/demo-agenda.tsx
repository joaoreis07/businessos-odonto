"use client";

import { useMemo, useState } from "react";
import { CalendarPlus, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { STATUS_META } from "@/modules/agenda/utils/agenda.utils";
import { cn } from "@/shared/lib/utils";
import { DEMO_AGENDA_SLOTS, DEMO_PROFESSIONALS, type DemoAppointment } from "../data";
import { AppointmentFormDialog } from "../dialogs";
import { useDemoStore } from "../store";

const WEEKDAYS = ["seg", "ter", "qua", "qui", "sex"] as const;
const WEEK_BASE = new Date(2026, 8, 14);

function agendaDays(weekOffset: number, appointments: DemoAppointment[]) {
  return WEEKDAYS.map((label, index) => {
    const date = new Date(WEEK_BASE);
    date.setDate(WEEK_BASE.getDate() + weekOffset * 7 + index);
    const day = index + 1;
    const count = appointments.filter(
      (item) => item.weekOffset === weekOffset && item.day === day,
    ).length;
    return {
      day,
      count,
      label: `${label}, ${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`,
    };
  });
}

export function DemoAgenda() {
  const { appointments } = useDemoStore();
  const [view, setView] = useState<"day" | "week">("week");
  const [query, setQuery] = useState("");
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DemoAppointment | undefined>();
  const [defaults, setDefaults] = useState<Partial<DemoAppointment>>();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const scoped = appointments.filter((item) => item.weekOffset === weekOffset);
    if (!q) return scoped;
    return scoped.filter(
      (item) =>
        item.patientName.toLowerCase().includes(q) || item.procedure.toLowerCase().includes(q),
    );
  }, [appointments, query, weekOffset]);

  const days = view === "day" ? agendaDays(weekOffset, appointments).filter((day) => day.day === selectedDay) : agendaDays(weekOffset, appointments);
  const visible = view === "day" ? filtered.filter((item) => item.day === selectedDay) : filtered;
  const slots = DEMO_AGENDA_SLOTS.slice(0, -1);

  function goToday() {
    setWeekOffset(0);
    setSelectedDay(1);
    setView("day");
  }

  function goPrev() {
    if (view === "week") {
      setWeekOffset((value) => value - 1);
      return;
    }
    if (selectedDay === 1) {
      setWeekOffset((value) => value - 1);
      setSelectedDay(5);
      return;
    }
    setSelectedDay((value) => value - 1);
  }

  function goNext() {
    if (view === "week") {
      setWeekOffset((value) => value + 1);
      return;
    }
    if (selectedDay === 5) {
      setWeekOffset((value) => value + 1);
      setSelectedDay(1);
      return;
    }
    setSelectedDay((value) => value + 1);
  }

  function openNew(partial?: Partial<DemoAppointment>) {
    setEditing(undefined);
    setDefaults({ weekOffset, day: selectedDay, time: "09:00", ...partial });
    setFormOpen(true);
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" className="min-h-10 sm:min-h-8" onClick={goToday}>
            Hoje
          </Button>
          <span className="flex items-center text-muted-foreground">
            <button
              type="button"
              className="grid size-10 place-items-center rounded-lg hover:bg-muted sm:size-8"
              aria-label="Período anterior"
              onClick={goPrev}
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-lg hover:bg-muted sm:size-8"
              aria-label="Próximo período"
              onClick={goNext}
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
        <Button type="button" className="ml-auto min-h-10 sm:min-h-8" onClick={() => openNew()}>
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
              <button
                key={day.label}
                type="button"
                onClick={() => {
                  setSelectedDay(day.day);
                  setView("day");
                }}
                className="border-b border-l border-border surface-subtle px-2 py-2 text-center hover:bg-muted/50"
              >
                <p className="truncate text-sm font-semibold text-foreground">{day.label}</p>
                <p className="truncate text-xs text-muted-foreground">{day.count} consultas</p>
              </button>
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
                    onClick={() => openNew({ day: day.day, time: slot, weekOffset })}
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
                    onClick={() => {
                      setEditing(item);
                      setDefaults(undefined);
                      setFormOpen(true);
                    }}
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

      <AppointmentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        appointment={editing}
        defaults={defaults}
      />
    </div>
  );
}
