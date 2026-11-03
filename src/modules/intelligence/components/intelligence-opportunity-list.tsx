"use client";

import Link from "next/link";
import type { IntelligenceOpportunityStatus } from "@prisma/client";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import type { IntelligenceOpportunityDTO } from "../dto/intelligence.dto";
import { INTELLIGENCE_PRIORITY_LABELS } from "../dto/intelligence.dto";
import { IntelligencePriorityBadge } from "./intelligence-priority-badge";
import { IntelligenceStatusBadge } from "./intelligence-status-badge";
function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

export function IntelligenceOpportunityList({
  items,
  canManagePatients,
  canManageAgenda,
  page,
  total,
  totalPages,
  onPageChange,
  onDisposition,
  onCompleteReturn,
}: {
  items: IntelligenceOpportunityDTO[];
  canManagePatients: boolean;
  canManageAgenda: boolean;
  page: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onDisposition: (
    item: IntelligenceOpportunityDTO,
    status: IntelligenceOpportunityStatus,
  ) => void;
  onCompleteReturn: (item: IntelligenceOpportunityDTO) => void;
}) {
  const firstRow = (page - 1) * 20 + 1;
  const lastRow = Math.min(firstRow + items.length - 1, total);

  return (
    <div className="surface-card divide-y divide-border overflow-hidden">
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={item.dedupeKey} className="flex flex-col gap-2.5 px-3 py-3 lg:flex-row lg:items-center lg:gap-3 lg:px-4 lg:py-2.5">
            <div className="min-w-0 flex-1 space-y-1.5 lg:space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-foreground">{item.patientName}</p>
                <IntelligencePriorityBadge priority={item.priority} />
                <IntelligenceStatusBadge status={item.status} />
                <span className="text-[11px] text-muted-foreground">{item.categoryLabel}</span>
              </div>
              <p className="text-sm text-foreground">{item.reason}</p>
              <dl className="grid gap-x-5 gap-y-0.5 text-xs text-muted-foreground sm:grid-cols-2 lg:text-[11px]">
                <div>
                  <dt className="inline font-medium">Contexto: </dt>
                  <dd className="inline">
                    {formatDate(item.contextDate)}
                    {item.contextLabel ? ` · ${item.contextLabel}` : ""}
                  </dd>
                </div>
                <div className="hidden lg:block">
                  <dt className="inline font-medium">Fonte: </dt>
                  <dd className="inline">{item.dataSource}</dd>
                </div>
                {item.amountLabel ? (
                  <div>
                    <dt className="inline font-medium">Valor: </dt>
                    <dd className="inline">{item.amountLabel}</dd>
                  </div>
                ) : null}
                {item.professionalName ? (
                  <div>
                    <dt className="inline font-medium">Profissional: </dt>
                    <dd className="inline">{item.professionalName}</dd>
                  </div>
                ) : null}
                <div className="hidden lg:block">
                  <dt className="inline font-medium">Prioridade: </dt>
                  <dd className="inline">{INTELLIGENCE_PRIORITY_LABELS[item.priority]}</dd>
                </div>
              </dl>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-1.5 lg:max-w-none lg:justify-end">
              {item.actions
                .filter((action) => Boolean(action.href))
                .map((action) => (
                  <Button key={action.kind + action.label} type="button" variant="outline" size="sm" asChild>
                    <Link href={action.href!}>{action.label}</Link>
                  </Button>
                ))}
              {canManageAgenda &&
              item.actions.some((a) => a.kind === "COMPLETE_RETURN") ? (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => onCompleteReturn(item)}
                >
                  Concluir alerta
                </Button>
              ) : null}
              {canManagePatients ? (
                <>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button type="button" variant="ghost" size="icon" className="size-8" aria-label="Mais ações">
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => onDisposition(item, "IN_PROGRESS")}>
                        Em acompanhamento
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => onDisposition(item, "RESOLVED")}>
                        Marcar como resolvido
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => onDisposition(item, "DISMISSED")}>
                        Dispensar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5">
        <p className="text-xs text-muted-foreground">
          Mostrando {firstRow} a {lastRow} de {total}
        </p>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Página anterior"
          >
            <ChevronLeft className="size-3.5" />
          </Button>
          <span className="px-2 text-xs tabular-nums text-muted-foreground">
            {page} / {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Próxima página"
          >
            <ChevronRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
