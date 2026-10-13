"use client";

import { ChevronDown, ChevronLeft, ChevronRight, Plus, Search, SlidersHorizontal, Printer, Settings2, PanelLeft } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import type { AgendaViewMode } from "../dto/agenda.dto";
import { addDays } from "../utils/agenda.utils";
import { Checkbox } from "@/shared/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";

export function AgendaToolbar({
  view,
  onViewChange,
  anchor,
  onAnchorChange,
  search,
  onSearchChange,
  includeCanceled,
  onIncludeCanceledChange,
  showWeekends,
  onShowWeekendsChange,
  showWaitingList,
  onShowWaitingListChange,
  showLunch,
  onShowLunchChange,
  dimPastAppointments,
  onDimPastAppointmentsChange,
  onCreate,
  onOpenFilters,
  title,
  sidebarVisible,
  onToggleSidebar,
  canCreate,
}: {
  view: AgendaViewMode;
  onViewChange: (view: AgendaViewMode) => void;
  anchor: Date;
  onAnchorChange: (date: Date) => void;
  search: string;
  onSearchChange: (value: string) => void;
  includeCanceled: boolean;
  onIncludeCanceledChange: (value: boolean) => void;
  showWeekends: boolean;
  onShowWeekendsChange: (value: boolean) => void;
  showWaitingList: boolean;
  onShowWaitingListChange: (value: boolean) => void;
  showLunch: boolean;
  onShowLunchChange: (value: boolean) => void;
  dimPastAppointments: boolean;
  onDimPastAppointmentsChange: (value: boolean) => void;
  onCreate: () => void;
  onOpenFilters?: () => void;
  title: string;
  sidebarVisible: boolean;
  onToggleSidebar: () => void;
  canCreate: boolean;
}) {
  function shift(amount: number) {
    if (view === "day" || view === "timeline") onAnchorChange(addDays(anchor, amount));
    else if (view === "month") onAnchorChange(addDays(anchor, amount * 30));
    else onAnchorChange(addDays(anchor, amount * 7));
  }

  return (
    <div className="flex min-h-[50px] flex-col gap-2 border-b border-[#e3e8f0] bg-white px-[14px] py-1 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {canCreate ? <Button type="button" size="sm" className="hidden h-8 gap-1.5 rounded-[7px] bg-[#0066ff] px-3.5 font-semibold text-white hover:bg-[#0056d6] lg:inline-flex" onClick={onCreate}>Novo <ChevronDown className="size-3.5" /></Button> : null}
        <Button type="button" variant="ghost" size="icon" className="hidden size-8 shrink-0 lg:inline-flex" aria-label={sidebarVisible ? "Ocultar painel lateral" : "Mostrar painel lateral"} onClick={onToggleSidebar}>
          <PanelLeft className="size-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon" className="size-8" aria-label="Período anterior" onClick={() => shift(-1)}>
          <ChevronLeft className="size-4" />
        </Button>
        <Button type="button" size="sm" variant="outline" className="h-8" onClick={() => onAnchorChange(new Date())}>
          Hoje
        </Button>
        <Button type="button" variant="ghost" size="icon" className="size-8" aria-label="Próximo período" onClick={() => shift(1)}>
          <ChevronRight className="size-4" />
        </Button>
        <p className="min-w-0 flex-1 text-[15px] font-semibold tracking-[-0.02em] text-foreground first-letter:uppercase md:flex-none">
          {title}
        </p>
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <div className="relative hidden min-w-0 flex-1 basis-full sm:block sm:min-w-[200px] sm:basis-auto xl:max-w-xs xl:flex-none">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar paciente ou procedimento"
            className="h-8 pl-8 text-sm"
          />
        </div>
        <Select value={view} onValueChange={(v) => onViewChange(v as AgendaViewMode)}>
          <SelectTrigger className="h-8 w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">Dia</SelectItem>
            <SelectItem value="week">Semana</SelectItem>
            <SelectItem value="month">Mês</SelectItem>
            <SelectItem value="timeline">Timeline</SelectItem>
            <SelectItem value="list">Lista</SelectItem>
          </SelectContent>
        </Select>
        {onOpenFilters ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-8 lg:hidden"
            onClick={onOpenFilters}
          >
            <SlidersHorizontal className="size-4" />
            Filtros
          </Button>
        ) : null}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" size="icon" variant="ghost" className="size-8" aria-label="Configurações da agenda">
              <Settings2 className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72 p-2">
            <DropdownMenuLabel className="px-2 py-1.5 text-xs font-normal text-muted-foreground">Configurações</DropdownMenuLabel>
            <AgendaOption label="Mostrar desmarcações" checked={includeCanceled} onChange={onIncludeCanceledChange} />
            <AgendaOption label="Mostrar lista de espera" checked={showWaitingList} onChange={onShowWaitingListChange} />
            <AgendaOption label="Mostrar horário de almoço" checked={showLunch} onChange={onShowLunchChange} />
            <AgendaOption label="Mostrar sábado e domingo" checked={showWeekends} onChange={onShowWeekendsChange} />
            <AgendaOption label="Reduzir brilho de eventos passados" checked={dimPastAppointments} onChange={onDimPastAppointmentsChange} />
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="px-2 py-1.5 text-xs font-normal text-muted-foreground">Outras opções</DropdownMenuLabel>
            <button type="button" onClick={() => window.print()} className="flex h-9 w-full items-center gap-2 rounded-sm px-2 text-sm hover:bg-accent"><Printer className="size-4" />Imprimir agenda</button>
          </DropdownMenuContent>
        </DropdownMenu>
        {canCreate ? <Button type="button" size="sm" className="h-8 lg:hidden" onClick={onCreate}>
          <Plus className="size-4" />
          Nova consulta
        </Button> : null}
      </div>
    </div>
  );
}

function AgendaOption({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex min-h-9 cursor-pointer items-center gap-2 rounded-sm px-2 text-sm hover:bg-accent">
      <Checkbox checked={checked} onCheckedChange={(value) => onChange(value === true)} />
      <span>{label}</span>
    </label>
  );
}
