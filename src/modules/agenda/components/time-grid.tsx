"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/shared/lib/utils";
import type { AppointmentClientDTO, ScheduleBlockClientDTO } from "../dto/agenda.dto";
import {
  CLINIC_END_HOUR,
  CLINIC_START_HOUR,
  PX_PER_MINUTE,
  SLOT_MINUTES,
  durationMinutes,
  formatTime,
  professionalPalette,
  snapToSlot,
  withTime,
} from "../utils/agenda.utils";
import { layoutIntervals } from "../utils/layout";
import { AppointmentCard } from "./appointment-card";
import styles from "./time-grid.module.css";

type DayColumn = {
  date: Date;
  key: string;
  label: string;
  count: number;
  professionalId?: string;
  professionalName?: string;
  professionalColor?: string;
  professionalSpecialty?: string | null;
  groupKey?: string;
  groupLabel?: string;
};

export function TimeGrid({
  days,
  appointments,
  blocks,
  onSelectAppointment,
  onCreateAt,
  onReschedule,
  dimPast = true,
  showLunch = true,
  framed = true,
  cardTitleMode = "patient",
  focusDate,
  groupByDate = false,
  dense = false,
  gridStartHour: gridStartHourProp,
  gridEndHour: gridEndHourProp,
}: {
  days: DayColumn[];
  appointments: AppointmentClientDTO[];
  blocks: ScheduleBlockClientDTO[];
  onSelectAppointment: (appointment: AppointmentClientDTO, anchorRect?: DOMRect) => void;
  onCreateAt: (startsAt: Date, endsAt: Date, professionalId?: string) => void;
  onReschedule: (id: string, startsAt: Date, endsAt: Date) => void;
  dimPast?: boolean;
  showLunch?: boolean;
  framed?: boolean;
  cardTitleMode?: "patient" | "procedure";
  focusDate?: Date;
  groupByDate?: boolean;
  dense?: boolean;
  gridStartHour?: number;
  gridEndHour?: number;
}) {
  const gridStartHour = gridStartHourProp ?? (groupByDate ? 8 : CLINIC_START_HOUR);
  const gridEndHour = gridEndHourProp ?? (groupByDate ? 18 : CLINIC_END_HOUR);
  const gridPxPerMinute = groupByDate ? 40 / 30 : PX_PER_MINUTE;
  const totalMinutes = (gridEndHour - gridStartHour) * 60;
  const height = totalMinutes * gridPxPerMinute;
  const verticalGutter = groupByDate ? 10 : 0;
  const slotMinutes = groupByDate ? 30 : SLOT_MINUTES;
  const dragRef = useRef<{
    id: string;
    mode: "move" | "resize";
    originY: number;
    originalStart: Date;
    originalEnd: Date;
    dayIndex: number;
  } | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const interval = window.setInterval(update, 60_000);
    return () => window.clearInterval(interval);
  }, []);
  const todayKey = now?.toDateString() ?? null;
  const perProfessionalHeaders =
    !groupByDate && !dense && days.some((day) => day.professionalId);
  const dayGroups = perProfessionalHeaders
    ? days.map((day) => ({
        key: day.key,
        date: day.date,
        label: day.groupLabel ?? day.label,
        count: day.count,
        columns: [day],
      }))
    : groupColumnsByDate(days);

  useEffect(() => {
    const root = scrollerRef.current;
    if (!root) return;
    if (root.scrollWidth <= root.clientWidth + 8) return;
    const target =
      root.querySelector("[data-agenda-focus='true']") ??
      root.querySelector("[data-agenda-today='true']");
    if (!(target instanceof HTMLElement)) return;
    target.scrollIntoView({ inline: "center", block: "nearest", behavior: "auto" });
  }, [days, focusDate]);

  return (
    <div
      ref={scrollerRef}
      className={cn("flex min-h-0 flex-1 overflow-auto overscroll-contain", styles.scroller, framed && "surface-card")}
    >
      <div className="sticky left-0 z-20 w-12 shrink-0 border-r border-border bg-card sm:w-14">
        <div className="h-16 border-b border-[#e3e8f0] bg-white" />
        <div style={{ height: height + verticalGutter * 2 }} className="relative">
          {Array.from({ length: totalMinutes / 30 + 1 }, (_, index) => {
            const minutes = index * 30;
            const hour = gridStartHour + Math.floor(minutes / 60);
            const minute = minutes % 60;
            const isHour = minute === 0;
            return (
              <div
                key={`${hour}-${minute}`}
                className={cn(
                  "absolute right-1.5 -translate-y-1/2 font-medium tabular-nums text-muted-foreground",
                isHour ? "text-[13px]" : "text-[11px] opacity-70",
                )}
                style={{ top: verticalGutter + minutes * gridPxPerMinute }}
              >
                {`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`}
              </div>
            );
          })}
          {now && now.getHours() >= gridStartHour && now.getHours() < gridEndHour && days.some((day) => day.date.toDateString() === todayKey) ? (
            <span
              className="absolute left-1 z-30 -translate-y-1/2 rounded-[4px] bg-[#e5322d] px-1 text-center text-[10.5px] font-bold leading-[16px] text-white"
              style={{ top: verticalGutter + ((now.getHours() * 60 + now.getMinutes() - gridStartHour * 60) * gridPxPerMinute), width: 46 }}
            >
              {formatTime(now)}
            </span>
          ) : null}
        </div>
      </div>

      <div
        className="grid min-w-0 flex-1 content-start"
        style={{
          gridTemplateColumns: `repeat(${dayGroups.length}, minmax(${dense ? "0" : "9.5rem"}, 1fr))`,
          gridTemplateRows: `4rem ${height + verticalGutter * 2}px`,
        }}
      >
        <div
          className="sticky top-0 z-10 grid h-16 bg-card"
          style={{
            gridColumn: "1 / -1",
            gridTemplateColumns: `repeat(${dayGroups.length}, minmax(0, 1fr))`,
          }}
        >
          {dayGroups.map((group) => {
            const isToday = todayKey !== null && group.date.toDateString() === todayKey;
            const colors = group.columns.map((column) => column.professionalColor ?? "#c9d1de");
            const staffNames = group.columns.map((column) => column.professionalName).filter(Boolean);
            const isUnstaffed = staffNames.length === 0;
            return (
              <div
                key={group.key}
                data-agenda-today={isToday ? "true" : undefined}
                data-agenda-focus={focusDate && group.date.toDateString() === focusDate.toDateString() ? "true" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center border-r border-border bg-white px-1 pb-1 text-center last:border-r-0",
                )}
                style={{
            gridColumn: "span 1",
                  borderBottomColor: "transparent",
                  backgroundImage: `linear-gradient(to right, ${colors.map((color, index) => `${color} ${(index * 100) / colors.length}%, ${color} ${((index + 1) * 100) / colors.length}%`).join(", ")})`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "100% 4px",
                  backgroundPosition: "bottom",
                }}
              >
                {dense ? (
                  <>
                    <p className="flex max-w-full items-center justify-center gap-1 text-[12px] font-semibold leading-none text-foreground">
                      <span className="truncate capitalize">{new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(group.date)}</span>
                      <span className={cn("shrink-0", isToday && "grid size-5 place-items-center rounded-full bg-[#0066ff] text-[11px] text-white")}>
                        {String(group.date.getDate()).padStart(2, "0")}
                      </span>
                    </p>
                    <p className="text-[12px] text-muted-foreground">Pacientes: {group.count}</p>
                  </>
                ) : (
                  <>
                    {group.columns[0]?.professionalName ? (
                      <>
                        <p
                          className="max-w-full truncate text-[13px] font-semibold leading-4 text-[#1b2536]"
                          style={{ color: professionalPalette(group.columns[0].professionalColor ?? "#64748b").text }}
                        >
                          {group.columns[0].professionalName}
                        </p>
                        <p className="max-w-full truncate text-[11.5px] leading-4 text-[#6b778c]">
                          {group.columns[0].professionalSpecialty ?? "—"}
                        </p>
                        <p className="text-[11px] leading-4 text-[#8a95a8]">
                          {group.count} {group.count === 1 ? "paciente" : "pacientes"}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="flex items-center justify-center gap-1 text-[13px] font-semibold leading-4 text-[#1b2536] first-letter:uppercase">
                          <span className="truncate">{isToday ? group.label.replace(/, \d{2}$/, "") : group.label}</span>
                          {isToday ? (
                            <span className="shrink-0 rounded-[11px] bg-[#0066ff] px-[7px] py-px text-[12px] leading-4 text-white">
                              {String(group.date.getDate()).padStart(2, "0")}
                            </span>
                          ) : null}
                        </p>
                        <p
                          className={cn("max-w-full truncate text-[12px] font-semibold leading-4", isUnstaffed && "text-[#8a95a8]")}
                          style={!isUnstaffed ? { color: professionalPalette(group.columns[0].professionalColor ?? "#64748b").text } : undefined}
                        >
                          {staffNames.length ? staffNames.join(" · ") : "Sem atendimento"}
                        </p>
                        <p className="text-[11.5px] leading-4 text-[#6b778c]">{isUnstaffed ? "—" : `${group.count} pacientes`}</p>
                      </>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
        {dayGroups.map((group) => (
        <div
          key={group.key}
          data-agenda-today={todayKey !== null && group.date.toDateString() === todayKey ? "true" : undefined}
          data-agenda-focus={focusDate && group.date.toDateString() === focusDate.toDateString() ? "true" : undefined}
          className="grid min-w-0 border-r border-border last:border-r-0"
          style={{ gridTemplateColumns: `repeat(${group.columns.length}, minmax(0, 1fr))` }}
        >
        {group.columns.map((day) => {
          const isToday = todayKey !== null && day.date.toDateString() === todayKey;
          const isFocus = focusDate
            ? day.date.toDateString() === focusDate.toDateString()
            : isToday;
          return (
          <div
            key={day.key}
            data-agenda-today={isToday ? "true" : undefined}
            data-agenda-focus={isFocus ? "true" : undefined}
            className="min-w-0 border-r border-border last:border-r-0"
          >
            <div
              className={cn("relative", !day.professionalColor && "bg-[repeating-linear-gradient(135deg,#f3f4f7_0_8px,#eceef3_8px_9px)]")}
              style={{ height, marginBlock: verticalGutter, ...(day.professionalColor ? { backgroundColor: professionalPalette(day.professionalColor).column } : {}) }}
            >
              {Array.from({ length: totalMinutes / 30 + 1 }, (_, index) => (
                <div
                  key={`grid-${index}`}
                  className={cn("absolute inset-x-0", index % 2 === 0 ? "border-t border-[rgba(120,135,160,.3)]" : "border-t border-[rgba(120,135,160,.14)]")}
                  style={{ top: index * 30 * gridPxPerMinute }}
                />
              ))}

              {Array.from({ length: totalMinutes / slotMinutes }, (_, index) => {
                const slotStart = withTime(day.date, gridStartHour, 0);
                slotStart.setMinutes(slotStart.getMinutes() + index * slotMinutes);
                const slotEnd = new Date(slotStart.getTime() + slotMinutes * 60_000);
                const slotLabel = formatTime(slotStart);
                return (
                  <button
                    key={`slot-${day.key}-${slotLabel}`}
                    type="button"
                    aria-label={`Criar consulta às ${slotLabel} em ${day.label}${day.professionalId ? ` com ${day.professionalName ?? day.label}` : ""}`}
                    className="absolute inset-x-0 z-[1] cursor-pointer border-b border-transparent text-left outline-none transition-colors hover:bg-primary/10 focus-visible:bg-primary/15"
                    style={{ top: index * slotMinutes * gridPxPerMinute, height: slotMinutes * gridPxPerMinute }}
                    onClick={() => onCreateAt(slotStart, slotEnd, day.professionalId)}
                  />
                );
              })}
              {blocks
                .filter((block) => {
                  if (!showLunch && block.type === "LUNCH") return false;
                  const start = new Date(block.startsAt);
                  return start.toDateString() === day.date.toDateString() && (!day.professionalId || !block.professionalId || block.professionalId === day.professionalId);
                })
                .map((block) => {
                  const start = new Date(block.startsAt);
                  const top = (start.getHours() * 60 + start.getMinutes() - gridStartHour * 60) * gridPxPerMinute;
                  const h = durationMinutes(block.startsAt, block.endsAt) * gridPxPerMinute;
                  return (
                    <div
                      key={block.id}
                      className="pointer-events-none absolute inset-x-0 bg-[repeating-linear-gradient(135deg,rgba(148,163,184,0.14)_0,rgba(148,163,184,0.14)_6px,transparent_6px,transparent_12px)]"
                      style={{ top, height: Math.max(h, 8) }}
                      title={block.title ?? block.type}
                    />
                  );
                })}

              {layoutIntervals(appointments
                .filter((appt) => new Date(appt.startsAt).toDateString() === day.date.toDateString() && (!day.professionalId || appt.professionalId === day.professionalId))
                .map((appointment) => ({
                  id: appointment.id,
                  startsAt: new Date(appointment.startsAt).getHours() * 60 + new Date(appointment.startsAt).getMinutes(),
                  endsAt: new Date(appointment.endsAt).getHours() * 60 + new Date(appointment.endsAt).getMinutes(),
                })), { startHour: gridStartHour, pxPerMinute: gridPxPerMinute })
                .map((layout) => {
                  const appt = appointments.find((appointment) => appointment.id === layout.id)!;
                  return (
                    <div key={appt.id} className="absolute z-[2]" style={{ top: layout.top, height: layout.height, left: `calc(${layout.leftPct}% + 3px)`, width: `calc(${layout.widthPct}% - 6px)` }}>
                      <AppointmentCard
                        appointment={appt}
                        dimmed={dimPast && !dense}
                        titleMode={cardTitleMode}
                        variant={dense ? "name" : "detail"}
                        blockHeight={layout.height}
                        narrow={layout.widthPct <= 40}
                        style={{ position: "absolute", inset: 0 }}
                        onClick={(event) => onSelectAppointment(appt, event.currentTarget.getBoundingClientRect())}
                        onDragStart={(event) => {
                          event.preventDefault();
                          const target = event.currentTarget.parentElement?.parentElement;
                          if (!target) return;
                          const dayIndex = days.findIndex((d) => d.key === day.key);
                          dragRef.current = {
                            id: appt.id,
                            mode: event.shiftKey ? "resize" : "move",
                            originY: event.clientY,
                            originalStart: new Date(appt.startsAt),
                            originalEnd: new Date(appt.endsAt),
                            dayIndex,
                          };

                          const onMove = (ev: PointerEvent) => {
                            const drag = dragRef.current;
                            if (!drag) return;
                            const deltaMinutes =
                              Math.round(((ev.clientY - drag.originY) / gridPxPerMinute) / slotMinutes) *
                              slotMinutes;
                            // live preview via style would be nicer; we commit on up
                            void deltaMinutes;
                          };

                          const onUp = (ev: PointerEvent) => {
                            const drag = dragRef.current;
                            dragRef.current = null;
                            window.removeEventListener("pointermove", onMove);
                            window.removeEventListener("pointerup", onUp);
                            if (!drag) return;
                            const deltaMinutes =
                              Math.round(((ev.clientY - drag.originY) / gridPxPerMinute) / slotMinutes) *
                              slotMinutes;
                            if (deltaMinutes === 0 && drag.mode === "move") return;
                            if (drag.mode === "resize") {
                              const endsAt = new Date(
                                drag.originalEnd.getTime() + deltaMinutes * 60_000,
                              );
                              if (endsAt <= drag.originalStart) return;
                              onReschedule(drag.id, drag.originalStart, snapToSlot(endsAt));
                              return;
                            }
                            const startsAt = snapToSlot(
                              new Date(drag.originalStart.getTime() + deltaMinutes * 60_000),
                            );
                            const endsAt = new Date(
                              drag.originalEnd.getTime() + deltaMinutes * 60_000,
                            );
                            onReschedule(drag.id, startsAt, endsAt);
                          };

                          window.addEventListener("pointermove", onMove);
                          window.addEventListener("pointerup", onUp);
                        }}
                      />
                      <div
                        className="absolute inset-x-2 bottom-0 z-20 hidden h-2 cursor-ns-resize rounded-b-md opacity-0 transition group-hover:opacity-100 md:block"
                        title="Redimensionar (ou arraste com Shift)"
                        onPointerDown={(event) => {
                          if (event.pointerType !== "mouse") return;
                          event.stopPropagation();
                          event.preventDefault();
                          dragRef.current = {
                            id: appt.id,
                            mode: "resize",
                            originY: event.clientY,
                            originalStart: new Date(appt.startsAt),
                            originalEnd: new Date(appt.endsAt),
                            dayIndex: days.findIndex((d) => d.key === day.key),
                          };
                          const onUp = (ev: PointerEvent) => {
                            const drag = dragRef.current;
                            dragRef.current = null;
                            window.removeEventListener("pointerup", onUp);
                            if (!drag) return;
                            const deltaMinutes =
                              Math.round(((ev.clientY - drag.originY) / gridPxPerMinute) / slotMinutes) *
                              slotMinutes;
                            const endsAt = snapToSlot(
                              new Date(drag.originalEnd.getTime() + deltaMinutes * 60_000),
                            );
                            if (endsAt <= drag.originalStart) return;
                            onReschedule(drag.id, drag.originalStart, endsAt);
                          };
                          window.addEventListener("pointerup", onUp);
                        }}
                      />
                    </div>
                  );
                })}

              {isToday && now && now.getHours() >= gridStartHour && now.getHours() < gridEndHour && (
                <div
                  className="pointer-events-none absolute inset-x-0 z-30 border-t-2 border-destructive"
                  style={{
                    top: (now.getHours() * 60 + now.getMinutes() - gridStartHour * 60) * gridPxPerMinute,
                  }}
                >
                  <span className="absolute -left-1 -top-1.5 size-2 rounded-full bg-destructive" />
                </div>
              )}
            </div>
          </div>
          );
        })}
        </div>
        ))}
      </div>
    </div>
  );
}

export function buildDayColumns(dates: Date[], appointments: AppointmentClientDTO[]) {
  return dates.map((date) => {
    const key = date.toISOString().slice(0, 10);
    const count = appointments.filter(
      (a) => new Date(a.startsAt).toDateString() === date.toDateString() && a.status !== "CANCELED",
    ).length;
    return {
      date,
      key,
      label: `${new Intl.DateTimeFormat("pt-BR", { weekday: "short" })
        .format(date)
        .replace(".", "")}, ${new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      }).format(date)}`,
      count,
    };
  });
}

export function buildProfessionalDayColumns(date: Date, professionals: { id: string; name: string; color: string }[], appointments: AppointmentClientDTO[]) {
  return buildProfessionalWeekColumns([date], professionals, appointments);
}

export function buildProfessionalWeekColumns(
  dates: Date[],
  professionals: { id: string; name: string; color: string; specialty?: string | null }[],
  appointments: AppointmentClientDTO[],
) {
  return dates.flatMap((date) => {
    const dailyAppointments = appointments.filter((appointment) => new Date(appointment.startsAt).toDateString() === date.toDateString());
    const knownProfessionalIds = new Set(professionals.map((professional) => professional.id));
    const lanes = [
      ...professionals,
      ...dailyAppointments
        .filter((appointment) => !knownProfessionalIds.has(appointment.professionalId))
        .filter((appointment, index, all) => all.findIndex((candidate) => candidate.professionalId === appointment.professionalId) === index)
        .map((appointment) => ({
          id: appointment.professionalId,
          name: appointment.professionalName,
          color: appointment.professionalColor,
          specialty: null as string | null,
        })),
    ];
    const key = date.toISOString().slice(0, 10);
    const label = `${new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(date)}, ${new Intl.DateTimeFormat("pt-BR", { day: "2-digit" }).format(date)}`;
    if (lanes.length === 0) {
      return [{ date, key, label, count: 0, groupKey: key, groupLabel: label }];
    }
    return lanes.map((professional) => ({
      date,
      key: `${key}-${professional.id}`,
      label,
      count: dailyAppointments.filter(
        (appointment) => appointment.professionalId === professional.id &&
          appointment.status !== "CANCELED",
      ).length,
      professionalId: professional.id,
      professionalName: professional.name,
      professionalColor: professional.color,
      professionalSpecialty: professional.specialty ?? null,
      groupKey: key,
      groupLabel: label,
    }));
  });
}

function groupColumnsByDate(days: DayColumn[]) {
  const groups: { key: string; date: Date; label: string; count: number; columns: DayColumn[] }[] = [];
  for (const day of days) {
    const key = day.groupKey ?? day.key;
    let group = groups.find((item) => item.key === key);
    if (!group) {
      group = { key, date: day.date, label: day.groupLabel ?? day.label, count: 0, columns: [] };
      groups.push(group);
    }
    group.count += day.count;
    group.columns.push(day);
  }
  return groups;
}

export function NowHint({ className }: { className?: string }) {
  return (
    <p className={cn("text-[11px] text-muted-foreground", className)}>
      <span className="md:hidden">Toque em uma consulta para abrir. Use Nova consulta para agendar.</span>
      <span className="hidden md:inline">
        Dica: duplo clique cria · arrastar move · Shift+arrastar ou alça redimensiona · {formatTime(new Date())}
      </span>
    </p>
  );
}
