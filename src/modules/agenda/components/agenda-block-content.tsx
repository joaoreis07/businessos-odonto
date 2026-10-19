import { agendaCardPieces, type AgendaCardFacts } from "../utils/card-content";

export function AgendaBlockContent({
  facts,
  name,
  timeRange,
}: {
  facts: AgendaCardFacts;
  name: string;
  timeRange: string;
}) {
  const pieces = new Set(agendaCardPieces(facts));
  const chips = [
    facts.financialPending ? { key: "fin", label: "Financeiro pendente", className: "text-[#9a6700]" } : null,
    facts.healthAlert ? { key: "health", label: facts.healthAlert, className: "text-[#9a3412]" } : null,
    facts.note ? { key: "note", label: "Observação", className: "text-[#57534e]" } : null,
  ].filter((chip) => chip !== null);

  return (
    <span className="flex h-full min-h-0 flex-col">
      <span className="truncate text-[12px] font-bold leading-tight">{name}</span>
      {pieces.has("time-procedure") ? (
        <span className="mt-0.5 block truncate text-[10.5px] leading-tight text-slate-600">
          {timeRange}
          {facts.procedure ? ` · ${facts.procedure}` : ""}
        </span>
      ) : null}
      {pieces.has("time") ? (
        <span className="mt-0.5 block truncate text-[10.5px] leading-tight text-slate-600">{timeRange}</span>
      ) : null}
      {pieces.has("status") && facts.statusLabel ? (
        <span className="mt-0.5 block truncate text-[10.5px] leading-tight">● {facts.statusLabel}</span>
      ) : null}
      {pieces.has("procedure") && facts.procedure ? (
        <span className="mt-0.5 block truncate text-[10.5px] leading-tight">{facts.procedure}</span>
      ) : null}
      {pieces.has("chips") && chips.length > 0 ? (
        <span className="mt-0.5 flex min-w-0 gap-1">
          {facts.narrow
            ? chips.map((chip) => (
                <span key={chip.key} title={chip.label} aria-label={chip.label} className={`inline-block size-2 shrink-0 rounded-full bg-current ${chip.className}`} />
              ))
            : chips.map((chip) => (
                <span key={chip.key} className={`truncate text-[10.5px] leading-tight ${chip.className}`}>
                  {chip.label}
                </span>
              ))}
        </span>
      ) : null}
      {pieces.has("footer") ? (
        <span className="mt-auto flex min-w-0 items-end gap-2 pt-1 text-[10.5px] leading-tight">
          <span className="truncate">{facts.phone}</span>
          {facts.durationLabel ? <span className="ml-auto shrink-0">{facts.durationLabel}</span> : null}
        </span>
      ) : null}
    </span>
  );
}
