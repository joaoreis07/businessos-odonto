import { CLINIC_END_HOUR, CLINIC_START_HOUR } from "./agenda.utils";

export function intervalsOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date,
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

/** Horário comercial padrão da clínica (America/Sao_Paulo, componentes locais do Date). */
export function assertWithinClinicHours(
  startsAt: Date,
  endsAt: Date,
  startHour = CLINIC_START_HOUR,
  endHour = CLINIC_END_HOUR,
): void {
  if (endsAt <= startsAt) {
    throw new Error("Horário final deve ser após o início");
  }
  const startMinutes = startsAt.getHours() * 60 + startsAt.getMinutes();
  const endMinutes = endsAt.getHours() * 60 + endsAt.getMinutes();
  const open = startHour * 60;
  const close = endHour * 60;
  if (startMinutes < open || endMinutes > close) {
    throw new Error(
      `Horário fora do expediente (${String(startHour).padStart(2, "0")}:00–${String(endHour).padStart(2, "0")}:00)`,
    );
  }
}

export function schedulingConflictMessage(kind: "appointment" | "block"): string {
  return kind === "block"
    ? "Horário bloqueado ou indisponível para este profissional"
    : "Conflito de horário: o profissional já possui outro agendamento neste intervalo";
}
