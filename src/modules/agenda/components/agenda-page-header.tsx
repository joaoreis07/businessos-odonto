"use client";

import { Plus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

export function AgendaPageHeader({
  canCreate,
  onCreate,
}: {
  canCreate: boolean;
  onCreate: () => void;
}) {
  return (
    <div className="shrink-0 border-b border-[var(--nivora-border)] bg-[var(--nivora-page)] px-4 py-4 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-[-0.03em] text-foreground sm:text-[1.625rem]">
            Agenda
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Gerencie os agendamentos da sua clínica.
          </p>
        </div>
        {canCreate ? (
          <Button
            type="button"
            onClick={onCreate}
            className="h-10 shrink-0 gap-2 bg-primary px-4 font-semibold hover:bg-primary-hover"
          >
            <Plus className="size-4" />
            Novo agendamento
          </Button>
        ) : null}
      </div>
    </div>
  );
}
