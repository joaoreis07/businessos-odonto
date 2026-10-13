"use client";

import { cn } from "@/shared/lib/utils";
import type { AppointmentClientDTO } from "../dto/agenda.dto";
import { STATUS_META, durationMinutes, formatTime, professionalPalette } from "../utils/agenda.utils";

export function AppointmentCard({
  appointment,
  compact = false,
  style,
  onClick,
  onDragStart,
  dimmed,
  titleMode = "patient",
  variant = "detail",
  showCompactChip = false,
}: {
  appointment: AppointmentClientDTO;
  compact?: boolean;
  style?: React.CSSProperties;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onDragStart?: (event: React.PointerEvent) => void;
  dimmed?: boolean;
  titleMode?: "patient" | "procedure";
  variant?: "detail" | "name";
  showCompactChip?: boolean;
}) {
  const status = STATUS_META[appointment.status];
  const palette = professionalPalette(appointment.professionalColor);
  const past = new Date(appointment.endsAt).getTime() < Date.now();
  const heading =
    titleMode === "procedure"
      ? appointment.procedure || appointment.title || "Consulta"
      : appointment.patientName;
  const subtitle =
    titleMode === "procedure"
      ? appointment.professionalName
      : appointment.procedure ?? appointment.professionalName;
  const showRange = durationMinutes(appointment.startsAt, appointment.endsAt) >= 30;

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse") return;
        onDragStart?.(event);
      }}
      style={{
        ...style,
        borderLeftColor: appointment.professionalColor,
        backgroundColor: palette.background,
        color: palette.text,
      }}
      className={cn(
        "group absolute left-0.5 right-0.5 z-10 overflow-hidden text-left transition hover:brightness-110",
        variant === "name" ? "rounded-[6px] border-l-4 px-1.5 py-0.5" : "rounded-md border-l-4 px-1.5 py-1",
        variant !== "name" && (dimmed || past) && appointment.status !== "IN_PROGRESS" && "opacity-70",
        appointment.status === "CANCELED" && "line-through opacity-45",
        variant === "name" ? "h-full min-h-0" : compact ? "min-h-[20px]" : "min-h-[32px]",
      )}
    >
      {variant === "name" ? (
        <>
          <p className="truncate text-[12px] font-bold leading-[1.25]">
            {appointment.patientName}
            {showCompactChip ? <span className="ml-1 rounded-full bg-white/70 px-[5px] py-px text-[9.5px] font-medium">{compactChipLabel()}</span> : null}
          </p>
          <p className="truncate text-[10.5px] leading-[1.25] opacity-80">
            {formatTime(appointment.startsAt)}–{formatTime(appointment.endsAt)} · {appointment.procedure ?? appointment.professionalName}
          </p>
        </>
      ) : compact ? (
          <p className="truncate text-[11px] font-semibold leading-4">{heading}</p>
      ) : (
        <>
        <p className="truncate text-[10px] font-medium leading-3 opacity-75">
            {formatTime(appointment.startsAt)}
            {showRange ? ` – ${formatTime(appointment.endsAt)}` : ""}
          </p>
          <p className="truncate text-[12px] font-semibold leading-4">{heading}</p>
          {subtitle ? (
            <p className="truncate text-[11px] leading-4 opacity-80">{subtitle}</p>
          ) : null}
          {appointment.status !== "SCHEDULED" &&
          durationMinutes(appointment.startsAt, appointment.endsAt) >= 45 ? (
            <span className={cn("status-pill mt-0.5", status.tone)}>{status.label}</span>
          ) : null}
        </>
      )}
    </button>
  );

  function compactChipLabel() {
    if (appointment.status !== "SCHEDULED") return status.label;
    const minutes = durationMinutes(appointment.startsAt, appointment.endsAt);
    if (minutes >= 60) return minutes % 60 === 0 ? `${minutes / 60}h` : `${Math.floor(minutes / 60)}h${minutes % 60}`;
    return "Urgente";
  }
}
