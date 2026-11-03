"use client";

import { useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { cn } from "@/shared/lib/utils";
import type {
  AppointmentClientDTO,
  ChairDTO,
  ProfessionalDTO,
  ReturnAlertClientDTO,
  RoomDTO,
  WaitingListClientDTO,
} from "../dto/agenda.dto";
import type { AppointmentStatus } from "@prisma/client";
import {
  STATUS_META,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  startOfMonth,
  startOfWeek,
} from "../utils/agenda.utils";
import { completeReturnAlertAction } from "../actions/agenda.actions";
import { toast } from "sonner";

const WEEKDAY_LETTERS = ["D", "S", "T", "Q", "Q", "S", "S"];

export function AgendaSidebar({
  anchor,
  onAnchorChange,
  professionals,
  rooms,
  chairs,
  selectedProfessionalIds,
  selectedRoomIds,
  selectedChairIds,
  onToggleProfessional,
  onToggleRoom,
  onToggleChair,
  waitingList,
  returnAlerts,
  onReturnCompleted,
  showWaitingList = true,
  className,
  touch = false,
  showWeekends,
  onShowWeekendsChange,
  includeCanceled,
  onIncludeCanceledChange,
  appointmentsForLegend = [],
  onScheduleFromWaiting,
  canManage = false,
}: {
  anchor: Date;
  onAnchorChange: (date: Date) => void;
  professionals: ProfessionalDTO[];
  rooms: RoomDTO[];
  chairs: ChairDTO[];
  selectedProfessionalIds: string[];
  selectedRoomIds: string[];
  selectedChairIds: string[];
  onToggleProfessional: (id: string) => void;
  onToggleRoom: (id: string) => void;
  onToggleChair: (id: string) => void;
  waitingList: WaitingListClientDTO[];
  returnAlerts: ReturnAlertClientDTO[];
  onReturnCompleted: (id: string) => void;
  showWaitingList?: boolean;
  className?: string;
  touch?: boolean;
  showWeekends?: boolean;
  onShowWeekendsChange?: (value: boolean) => void;
  includeCanceled?: boolean;
  onIncludeCanceledChange?: (value: boolean) => void;
  appointmentsForLegend?: AppointmentClientDTO[];
  onScheduleFromWaiting?: (item: WaitingListClientDTO) => void;
  canManage?: boolean;
}) {
  const statusCounts = useMemo(() => {
    const counts = {} as Record<AppointmentStatus, number>;
    for (const appt of appointmentsForLegend) {
      counts[appt.status] = (counts[appt.status] ?? 0) + 1;
    }
    return counts;
  }, [appointmentsForLegend]);
  const [monthCursor, setMonthCursor] = useState(startOfMonth(anchor));
  const [returnSearch, setReturnSearch] = useState("");
  const daySize = touch ? "h-9 w-full" : "size-8 w-full";
  const rowClass = touch
    ? "flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-1 py-1 hover:bg-muted/50"
    : "flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 hover:bg-muted/50";

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(monthCursor));
    const end = endOfWeek(endOfMonth(monthCursor));
    return eachDayOfInterval(start, end);
  }, [monthCursor]);

  const allProfessionalsSelected =
    professionals.length > 0 && professionals.every((pro) => selectedProfessionalIds.includes(pro.id));

  return (
    <aside className={cn("flex w-full shrink-0 flex-col bg-[#fbfcfe]", className)}>
      <div className="pb-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground first-letter:uppercase">
            {new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(monthCursor)}
          </p>
          <div className="flex">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={touch ? "size-10" : "size-7"}
              aria-label="Mês anterior"
              onClick={() => setMonthCursor((month) => new Date(month.getFullYear(), month.getMonth() - 1, 1))}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={touch ? "size-10" : "size-7"}
              aria-label="Próximo mês"
              onClick={() => setMonthCursor((month) => new Date(month.getFullYear(), month.getMonth() + 1, 1))}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-7 text-center text-[10px] font-medium text-muted-foreground">
          {WEEKDAY_LETTERS.map((letter, index) => (
            <span key={`${letter}-${index}`} className="py-0.5">
              {letter}
            </span>
          ))}
        </div>
        <div className="mt-0.5 grid grid-cols-7">
          {days.map((day) => {
            const selected = day.toDateString() === anchor.toDateString();
            const inSelectedWeek = day >= startOfWeek(anchor) && day <= endOfWeek(anchor);
            const outside = day.getMonth() !== monthCursor.getMonth();
            const today = day.toDateString() === new Date().toDateString();
            return (
              <button
                key={day.toISOString()}
                type="button"
                onClick={() => onAnchorChange(day)}
                className={cn(
                  "mx-auto grid place-items-center rounded-md text-[12px] transition",
                  daySize,
                  selected && "bg-[#0066ff] font-semibold text-white",
                  !selected && inSelectedWeek && "rounded-none bg-[#0066ff]/10",
                  !selected && today && "font-semibold text-primary",
                  !selected && !today && "text-foreground hover:bg-muted",
                  outside && !selected && "text-muted-foreground/50",
                )}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>
      </div>

      {onShowWeekendsChange && onIncludeCanceledChange ? (
        <FilterGroup title="Exibição">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className={cn(
              "w-full justify-start",
              touch && "min-h-11",
              showWeekends && "border-primary/40 bg-brand-50 text-primary",
            )}
            onClick={() => onShowWeekendsChange(!showWeekends)}
          >
            Fins de semana
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className={cn(
              "mt-1.5 w-full justify-start",
              touch && "min-h-11",
              includeCanceled && "border-primary/40 bg-brand-50 text-primary",
            )}
            onClick={() => onIncludeCanceledChange(!includeCanceled)}
          >
            Desmarcações
          </Button>
        </FilterGroup>
      ) : null}

      <FilterGroup title="Profissionais">
        {professionals.length > 1 ? (
          <label className={rowClass}>
            <Checkbox
              checked={allProfessionalsSelected}
              onCheckedChange={() => {
                if (allProfessionalsSelected) {
                  professionals.forEach((pro) => {
                    if (selectedProfessionalIds.includes(pro.id)) onToggleProfessional(pro.id);
                  });
                  return;
                }
                professionals.forEach((pro) => {
                  if (!selectedProfessionalIds.includes(pro.id)) onToggleProfessional(pro.id);
                });
              }}
            />
            <span className="text-sm text-muted-foreground">Todos os profissionais</span>
          </label>
        ) : null}
        {professionals.map((pro) => (
          <label key={pro.id} className={rowClass}>
            <Checkbox
              checked={selectedProfessionalIds.includes(pro.id)}
              onCheckedChange={() => onToggleProfessional(pro.id)}
              style={{ borderColor: pro.color, backgroundColor: selectedProfessionalIds.includes(pro.id) ? pro.color : undefined }}
              className="text-white"
            />
            <span className="truncate text-[13px]">{pro.name}</span>
          </label>
        ))}
      </FilterGroup>

      <FilterGroup title="Consultórios">
        {rooms.length === 0 && <EmptyHint text="Nenhum consultório cadastrado" />}
        {rooms.map((room) => (
          <label key={room.id} className={rowClass}>
            <Checkbox
              checked={selectedRoomIds.includes(room.id)}
              onCheckedChange={() => onToggleRoom(room.id)}
            />
            {room.color ? (
              <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: room.color }} />
            ) : null}
            <span className="truncate text-sm">{room.name}</span>
          </label>
        ))}
      </FilterGroup>

      {chairs.length > 0 ? (
        <FilterGroup title="Cadeiras">
          {chairs.map((chair) => (
            <label key={chair.id} className={rowClass}>
              <Checkbox
                checked={selectedChairIds.includes(chair.id)}
                onCheckedChange={() => onToggleChair(chair.id)}
              />
              <span className="truncate text-sm">{chair.name}</span>
            </label>
          ))}
        </FilterGroup>
      ) : null}

      <FilterGroup title="Status">
        <div className="flex flex-col gap-1 px-0.5">
          {Object.entries(STATUS_META).map(([key, meta]) => {
            const count = statusCounts[key as AppointmentStatus] ?? 0;
            return (
              <div key={key} className="flex items-center justify-between gap-2">
                <span className={cn("status-pill shrink-0", meta.tone)}>{meta.label}</span>
                <span className="text-xs tabular-nums text-muted-foreground">{count}</span>
              </div>
            );
          })}
        </div>
      </FilterGroup>

      {showWaitingList ? <FilterGroup title="Lista de espera">
        {waitingList.length === 0 && <EmptyHint text="Vazia" />}
        {waitingList.map((item) => (
          <div key={item.id} className="flex items-start gap-2 rounded-md px-1 py-1.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{item.patientName}</p>
              <p className="text-[11px] text-muted-foreground">
                {item.professionalName ?? "Qualquer profissional"}
              </p>
            </div>
            {canManage && onScheduleFromWaiting ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7 shrink-0 px-2 text-xs"
                onClick={() => onScheduleFromWaiting(item)}
              >
                Agendar
              </Button>
            ) : null}
          </div>
        ))}
      </FilterGroup> : null}

      <FilterGroup title={`Alertas de retorno · ${returnAlerts.length}`}>
        <div className="relative mb-1.5">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input value={returnSearch} onChange={(event) => setReturnSearch(event.target.value)} placeholder="Buscar retorno" className="h-8 pl-7 text-xs" />
        </div>
        {returnAlerts.length === 0 && <EmptyHint text="Nenhum retorno pendente" />}
        {returnAlerts.filter((item) => item.patientName.toLocaleLowerCase().includes(returnSearch.toLocaleLowerCase())).map((item) => (
          <div key={item.id} className="flex items-start gap-2 rounded-md px-1 py-1.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{item.patientName}</p>
              <p className="text-[11px] text-muted-foreground">
                {new Intl.DateTimeFormat("pt-BR").format(new Date(item.dueDate))}
                {item.reason ? ` · ${item.reason}` : ""}
              </p>
            </div>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={touch ? "size-10" : "size-7"}
              aria-label={`Concluir retorno de ${item.patientName}`}
              onClick={async () => {
                const result = await completeReturnAlertAction(item.id);
                if (!result.success) {
                  toast.error(result.error);
                  return;
                }
                onReturnCompleted(item.id);
                toast.success("Retorno concluído");
              }}
            >
              <Check className="size-3.5" />
            </Button>
          </div>
        ))}
      </FilterGroup>
    </aside>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-[#e3e8f0] py-2">
      <p className="mb-1.5 text-[12.5px] font-semibold tracking-normal text-[#1b2536]">
        {title}
      </p>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function EmptyHint({ text }: { text: string }) {
  return <p className="px-1 py-0.5 text-xs text-muted-foreground">{text}</p>;
}
