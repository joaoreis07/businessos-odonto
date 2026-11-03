import type { IntelligenceOpportunityStatus } from "@prisma/client";
import { cn } from "@/shared/lib/utils";

const labels: Record<IntelligenceOpportunityStatus, string> = {
  PENDING: "Pendente",
  IN_PROGRESS: "Em acompanhamento",
  RESOLVED: "Resolvido",
  DISMISSED: "Dispensado",
};

const tones: Record<IntelligenceOpportunityStatus, string> = {
  PENDING: "bg-primary/10 text-primary",
  IN_PROGRESS: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  RESOLVED: "bg-success/15 text-success",
  DISMISSED: "bg-muted text-muted-foreground",
};

export function IntelligenceStatusBadge({ status }: { status: IntelligenceOpportunityStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-medium",
        tones[status],
      )}
    >
      {labels[status]}
    </span>
  );
}
