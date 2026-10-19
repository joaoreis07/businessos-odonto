/** Quais linhas cabem no card, só pelo conteúdo. Não altera top, height nem faixa. */
export type AgendaCardPiece = "name" | "time-procedure" | "time" | "status" | "procedure" | "chips" | "footer";

export type AgendaCardFacts = {
  heightPx: number;
  narrow: boolean;
  statusLabel?: string | null;
  procedure?: string | null;
  financialPending?: boolean;
  healthAlert?: string | null;
  note?: string | null;
  phone?: string | null;
  durationLabel?: string | null;
};

function hasChips(facts: AgendaCardFacts) {
  return Boolean(facts.financialPending || facts.healthAlert || facts.note);
}

export function agendaCardPieces(facts: AgendaCardFacts): AgendaCardPiece[] {
  if (facts.narrow) {
    const pieces: AgendaCardPiece[] = ["name", "time"];
    if (hasChips(facts)) pieces.push("chips");
    return pieces;
  }
  const pieces: AgendaCardPiece[] = ["name", "time-procedure"];
  if (facts.heightPx < 60) return pieces;
  if (facts.statusLabel) pieces.push("status");
  if (facts.heightPx < 100) return pieces;
  if (facts.procedure) pieces.push("procedure");
  if (hasChips(facts)) pieces.push("chips");
  if (facts.heightPx >= 160 && (facts.phone || facts.durationLabel)) pieces.push("footer");
  return pieces;
}

export function formatBlockDuration(start: string, end: string): string | null {
  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);
  if ([startHour, startMinute, endHour, endMinute].some((part) => Number.isNaN(part))) return null;
  const minutes = endHour * 60 + endMinute - (startHour * 60 + startMinute);
  if (minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours > 0 && rest > 0) return `${hours} h ${rest} min`;
  if (hours > 0) return `${hours} h`;
  return `${rest} min`;
}
