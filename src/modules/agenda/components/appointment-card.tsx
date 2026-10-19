"use client";

import { cn } from "@/shared/lib/utils";
import type { AppointmentClientDTO } from "../dto/agenda.dto";
import { AgendaBlockContent } from "./agenda-block-content";
import { formatBlockDuration } from "../utils/card-content";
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
  blockHeight,
  narrow = false,
}: {
  appointment: AppointmentClientDTO;
  compact?: boolean;
  style?: React.CSSProperties;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onDragStart?: (event: React.PointerEvent) => void;
  dimmed?: boolean;
  titleMode?: "patient" | "procedure";
  variant?: "detail" | "name";
  blockHeight?: number;
  narrow?: boolean;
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
        <AgendaBlockContent
          name={appointment.patientName}
          timeRange={`${formatTime(appointment.startsAt)}–${formatTime(appointment.endsAt)}`}
          facts={{
            heightPx: blockHeight ?? 0,
            narrow,
            statusLabel: status.label,
            procedure: appointment.procedure ?? subtitle,
            note: appointment.notes,
            phone: appointment.patientPhone,
            durationLabel: formatBlockDuration(formatTime(appointment.startsAt), formatTime(appointment.endsAt)),
          }}
        />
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
}
