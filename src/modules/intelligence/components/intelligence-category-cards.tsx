"use client";

import type { IntelligenceCategory } from "@prisma/client";
import { cn } from "@/shared/lib/utils";

export function IntelligenceCategoryCards({
  counts,
  labels,
  accents,
  active,
  onSelect,
}: {
  counts: Record<IntelligenceCategory, number>;
  labels: Record<IntelligenceCategory, string>;
  accents: Record<IntelligenceCategory, string>;
  active: IntelligenceCategory | "ALL";
  onSelect: (category: IntelligenceCategory | "ALL") => void;
}) {
  const categories = Object.keys(labels) as IntelligenceCategory[];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-7">
      {categories.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onSelect(active === key ? "ALL" : key)}
          className={cn(
            "surface-card border-t-[3px] px-3 py-3 text-left transition hover:shadow-md",
            accents[key],
            active === key ? "ring-2 ring-primary/30" : "",
          )}
        >
          <p className="text-2xl font-bold tracking-tight text-foreground">{counts[key]}</p>
          <p className="mt-1 text-[11px] font-medium leading-snug text-muted-foreground">
            {labels[key]}
          </p>
        </button>
      ))}
    </div>
  );
}
