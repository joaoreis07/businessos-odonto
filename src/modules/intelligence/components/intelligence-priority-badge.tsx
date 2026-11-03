import type { IntelligencePriority } from "../dto/intelligence.dto";
import { INTELLIGENCE_PRIORITY_LABELS } from "../dto/intelligence.dto";
import { cn } from "@/shared/lib/utils";

const tones: Record<IntelligencePriority, string> = {
  HIGH: "bg-destructive/15 text-destructive",
  MEDIUM: "bg-warning/15 text-warning",
  LOW: "bg-muted text-muted-foreground",
};

export function IntelligencePriorityBadge({ priority }: { priority: IntelligencePriority }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        tones[priority],
      )}
    >
      {INTELLIGENCE_PRIORITY_LABELS[priority]}
    </span>
  );
}
