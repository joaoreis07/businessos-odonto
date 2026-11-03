"use client";

import type { ReportsHeatmapCell } from "../dto/reports.dto";

const DAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const HOUR_MIN = 7;
const HOUR_MAX = 20;

function cellTone(count: number, max: number): string {
  if (count <= 0 || max <= 0) return "bg-[#F5F7FA]";
  const ratio = count / max;
  if (ratio >= 0.75) return "bg-[#0066FF] text-white";
  if (ratio >= 0.5) return "bg-[#4D94FF] text-white";
  if (ratio >= 0.25) return "bg-[#99C2FF] text-[#0D1B2A]";
  return "bg-[#CCE0FF] text-[#0D1B2A]";
}

export function ReportsHeatmap({
  cells,
  max,
}: {
  cells: ReportsHeatmapCell[];
  max: number;
}) {
  const lookup = new Map(cells.map((c) => [`${c.dayOfWeek}-${c.hour}`, c.count]));
  const hours = Array.from({ length: HOUR_MAX - HOUR_MIN + 1 }, (_, i) => HOUR_MIN + i);

  return (
    <div className="min-w-0 overflow-x-auto">
      <div className="inline-block min-w-[640px]">
        <div className="grid grid-cols-[48px_repeat(7,minmax(0,1fr))] gap-1">
          <div />
          {DAY_LABELS.map((label) => (
            <div key={label} className="text-center text-xs font-medium text-muted-foreground">
              {label}
            </div>
          ))}
          {hours.map((hour) => (
            <div key={`row-${hour}`} className="contents">
              <div className="flex items-center justify-end pr-2 text-xs text-muted-foreground">
                {String(hour).padStart(2, "0")}:00
              </div>
              {DAY_LABELS.map((_, dayIndex) => {
                const count = lookup.get(`${dayIndex}-${hour}`) ?? 0;
                return (
                  <div
                    key={`${dayIndex}-${hour}`}
                    title={`${DAY_LABELS[dayIndex]} ${String(hour).padStart(2, "0")}:00 — ${count} agendamento${count === 1 ? "" : "s"}`}
                    className={`flex h-8 items-center justify-center rounded-md text-[10px] font-medium ${cellTone(count, max)}`}
                  >
                    {count > 0 ? count : ""}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>Legenda:</span>
          <span className="inline-flex h-4 w-8 rounded bg-[#F5F7FA] ring-1 ring-[#E5EAF0]" /> vazio
          <span className="inline-flex h-4 w-8 rounded bg-[#CCE0FF]" /> baixo
          <span className="inline-flex h-4 w-8 rounded bg-[#0066FF]" /> alto
        </div>
      </div>
    </div>
  );
}
