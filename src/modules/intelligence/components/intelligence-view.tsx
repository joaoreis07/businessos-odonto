"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useTransition } from "react";
import { BrainCircuit, Search, SlidersHorizontal } from "lucide-react";
import type { IntelligenceCategory, IntelligenceOpportunityStatus } from "@prisma/client";
import { NivoraMainContent } from "@/modules/app-shell/components/nivora-main-content";
import { EmptyState } from "@/shared/components/empty-state";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { toast } from "sonner";
import {
  completeReturnFromIntelligenceAction,
  listIntelligenceOpportunitiesAction,
  updateIntelligenceDispositionAction,
} from "../actions/intelligence.actions";
import type {
  IntelligenceOpportunityDTO,
  IntelligencePriority,
  IntelligenceProfessionalOption,
} from "../dto/intelligence.dto";
import {
  INTELLIGENCE_CATEGORY_LABELS,
  INTELLIGENCE_PRIORITY_LABELS,
} from "../dto/intelligence.dto";
import { IntelligenceCategoryCards } from "./intelligence-category-cards";
import { IntelligenceOpportunityList } from "./intelligence-opportunity-list";
const CATEGORY_ACCENTS: Record<IntelligenceCategory, string> = {
  LONG_ABSENCE: "border-t-warning",
  COMMERCIAL_OPPORTUNITY: "border-t-primary",
  BUDGET_NO_RESPONSE: "border-t-violet-500",
  NO_NEXT_APPOINTMENT: "border-t-sky-500",
  MISSED_OR_CANCELED: "border-t-destructive",
  FINANCE_OVERDUE: "border-t-success",
  NEEDS_CONTACT: "border-t-teal-500",
};

export function IntelligenceView({
  canManagePatients,
  canManageAgenda,
}: {
  canManagePatients: boolean;
  canManageAgenda: boolean;
}) {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<IntelligenceOpportunityDTO[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [counts, setCounts] = useState<Record<IntelligenceCategory, number>>({
    LONG_ABSENCE: 0,
    COMMERCIAL_OPPORTUNITY: 0,
    BUDGET_NO_RESPONSE: 0,
    NO_NEXT_APPOINTMENT: 0,
    MISSED_OR_CANCELED: 0,
    FINANCE_OVERDUE: 0,
    NEEDS_CONTACT: 0,
  });
  const [recallDays, setRecallDays] = useState(180);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<IntelligenceCategory | "ALL">("ALL");
  const [priority, setPriority] = useState<IntelligencePriority | "ALL">("ALL");
  const [status, setStatus] = useState<IntelligenceOpportunityStatus | "ALL">("ALL");
  const [professionalId, setProfessionalId] = useState<string>("ALL");
  const [periodDays, setPeriodDays] = useState<string>("ALL");
  const [professionals, setProfessionals] = useState<IntelligenceProfessionalOption[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [, startTransition] = useTransition();

  const load = useCallback(async () => {
    try {
      const result = await listIntelligenceOpportunitiesAction({
        search: search.trim() || undefined,
        category: category === "ALL" ? undefined : category,
        priority: priority === "ALL" ? undefined : priority,
        status: status === "ALL" ? undefined : status,
        professionalId: professionalId === "ALL" ? undefined : professionalId,
        periodDays: periodDays === "ALL" ? undefined : Number(periodDays),
        page,
        pageSize: 20,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setItems(result.data.items);
      setTotal(result.data.total);
      setTotalPages(result.data.totalPages);
      setCounts(result.data.countsByCategory);
      setRecallDays(result.data.recallDays);
      setProfessionals(result.data.professionals);
    } finally {
      setLoading(false);
    }
  }, [search, category, priority, status, professionalId, periodDays, page]);

  useEffect(() => {
    const handle = setTimeout(() => {
      startTransition(() => {
        void load();
      });
    }, 160);
    return () => clearTimeout(handle);
  }, [load]);

  async function setDisposition(
    item: IntelligenceOpportunityDTO,
    nextStatus: IntelligenceOpportunityStatus,
  ) {
    const result = await updateIntelligenceDispositionAction({
      dedupeKey: item.dedupeKey,
      category: item.category,
      patientId: item.patientId,
      status: nextStatus,
    });
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(result.message ?? "Atualizado");
    void load();
  }

  async function completeReturn(item: IntelligenceOpportunityDTO) {
    if (item.entityType !== "ReturnAlert" || !item.entityId) return;
    const result = await completeReturnFromIntelligenceAction({ returnAlertId: item.entityId });
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(result.message);
    void load();
  }

  if (loading) return <PageSkeleton />;

  const activeFilterCount = [
    category !== "ALL",
    priority !== "ALL",
    status !== "ALL",
    Boolean(search.trim()),
    professionalId !== "ALL",
    periodDays !== "ALL",
  ].filter(Boolean).length;

  return (
    <NivoraMainContent className="min-w-0 space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.03em] text-foreground sm:text-[1.625rem]">
            Central de Inteligência
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Oportunidades e pendências com base nos dados da clínica. Ausência de visita: intervalo
            de {recallDays} dias.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="min-h-10 sm:min-h-8"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal className="size-4" />
          Filtros
          {activeFilterCount > 0 ? (
            <span className="grid size-4 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
              {activeFilterCount}
            </span>
          ) : null}
        </Button>
      </div>

      <IntelligenceCategoryCards
        counts={counts}
        accents={CATEGORY_ACCENTS}
        labels={INTELLIGENCE_CATEGORY_LABELS}
        active={category}
        onSelect={(value) => {
          setPage(1);
          setCategory(value);
        }}
      />

      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            placeholder="Buscar paciente ou motivo"
            className="h-10 pl-8"
            aria-label="Buscar paciente ou motivo"
          />
        </div>
        {filtersOpen ? (
          <div className="flex flex-wrap gap-2">
            <Select
              value={priority}
              onValueChange={(value) => {
                setPage(1);
                setPriority(value as IntelligencePriority | "ALL");
              }}
            >
              <SelectTrigger className="h-10 w-[140px] sm:h-8">
                <SelectValue placeholder="Prioridade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todas prioridades</SelectItem>
                {(Object.keys(INTELLIGENCE_PRIORITY_LABELS) as IntelligencePriority[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {INTELLIGENCE_PRIORITY_LABELS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={status}
              onValueChange={(value) => {
                setPage(1);
                setStatus(value as IntelligenceOpportunityStatus | "ALL");
              }}
            >
              <SelectTrigger className="h-10 w-[160px] sm:h-8">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos status</SelectItem>
                <SelectItem value="PENDING">Pendente</SelectItem>
                <SelectItem value="IN_PROGRESS">Em acompanhamento</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={professionalId}
              onValueChange={(value) => {
                setPage(1);
                setProfessionalId(value);
              }}
            >
              <SelectTrigger className="h-10 w-[180px] sm:h-8">
                <SelectValue placeholder="Profissional" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos profissionais</SelectItem>
                {professionals.map((pro) => (
                  <SelectItem key={pro.id} value={pro.id}>
                    {pro.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={periodDays}
              onValueChange={(value) => {
                setPage(1);
                setPeriodDays(value);
              }}
            >
              <SelectTrigger className="h-10 w-[150px] sm:h-8">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todo período</SelectItem>
                <SelectItem value="30">Últimos 30 dias</SelectItem>
                <SelectItem value="90">Últimos 90 dias</SelectItem>
                <SelectItem value="180">Últimos 180 dias</SelectItem>
              </SelectContent>
            </Select>
            {category !== "ALL" ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => setCategory("ALL")}>
                Limpar categoria
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {total > 0 ? (
        <p className="text-xs text-muted-foreground">
          {total} oportunidade{total === 1 ? "" : "s"}
          {search.trim() ? ` para “${search.trim()}”` : ""}
        </p>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          icon={BrainCircuit}
          title="Nenhuma oportunidade neste filtro"
          description="Quando houver pendências identificadas nos módulos da clínica, elas aparecerão aqui com motivo e ações."
        />
      ) : (
        <IntelligenceOpportunityList
          items={items}
          canManagePatients={canManagePatients}
          canManageAgenda={canManageAgenda}
          page={page}
          total={total}
          totalPages={totalPages}
          onPageChange={setPage}
          onDisposition={setDisposition}
          onCompleteReturn={completeReturn}
        />
      )}

      <p className="text-xs text-muted-foreground">
        As identificações são determinísticas e derivadas de agenda, pacientes, orçamentos e
        financeiro — sem mensagens ou cobranças criadas por esta tela.{" "}
        <Link href="/app/agenda" className="text-primary hover:underline">
          Abrir agenda
        </Link>
      </p>
    </NivoraMainContent>
  );
}
