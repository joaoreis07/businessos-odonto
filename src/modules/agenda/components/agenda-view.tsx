"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CalendarDays } from "lucide-react";
import { EmptyState } from "@/shared/components/empty-state";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import {
  getAgendaBootstrapAction,
  getAgendaRangeAction,
  rescheduleAppointmentAction,
} from "../actions/agenda.actions";
import type {
  AgendaBootstrapDTO,
  AgendaViewMode,
  AppointmentClientDTO,
  ScheduleBlockClientDTO,
} from "../dto/agenda.dto";
import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  formatDayLabel,
  rangeForView,
  startOfMonth,
  startOfWeek,
} from "../utils/agenda.utils";
import { AgendaSidebar } from "./agenda-sidebar";
import { AgendaPageHeader } from "./agenda-page-header";
import { AgendaToolbar } from "./agenda-toolbar";
import { AgendaFrame } from "./agenda-frame";
import { AppointmentFormDialog } from "./appointment-form-dialog";
import { AppointmentSheet } from "./appointment-sheet";
import { TimeGrid, buildDayColumns, buildProfessionalDayColumns, buildProfessionalWeekColumns } from "./time-grid";
import { STATUS_META, formatTime } from "../utils/agenda.utils";
import { cn } from "@/shared/lib/utils";

export function AgendaView({
  canManage,
  canViewFinance = false,
}: {
  canManage: boolean;
  canViewFinance?: boolean;
}) {
  const [loading, setLoading] = useState(true);
  const [bootstrap, setBootstrap] = useState<AgendaBootstrapDTO | null>(null);
  const [appointments, setAppointments] = useState<AppointmentClientDTO[]>([]);
  const [blocks, setBlocks] = useState<ScheduleBlockClientDTO[]>([]);
  const [view, setView] = useState<AgendaViewMode>("day");
  const [anchor, setAnchor] = useState(() => new Date());
  const [search, setSearch] = useState("");
  const [includeCanceled, setIncludeCanceled] = useState(false);
  const [showWeekends, setShowWeekends] = useState(true);
  const [showWaitingList, setShowWaitingList] = useState(true);
  const [showLunch, setShowLunch] = useState(true);
  const [dimPastAppointments, setDimPastAppointments] = useState(true);
  const [selectedProfessionalIds, setSelectedProfessionalIds] = useState<string[]>([]);
  const [selectedRoomIds, setSelectedRoomIds] = useState<string[]>([]);
  const [selectedChairIds, setSelectedChairIds] = useState<string[]>([]);
  const [selected, setSelected] = useState<AppointmentClientDTO | null>(null);
  const [appointmentAnchor, setAppointmentAnchor] = useState<DOMRect | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [draftStart, setDraftStart] = useState(() => new Date());
  const [draftEnd, setDraftEnd] = useState(() => new Date(Date.now() + 30 * 60_000));
  const [draftProfessionalId, setDraftProfessionalId] = useState<string | undefined>();
  const [draftDefaultPatient, setDraftDefaultPatient] = useState<
    { id: string; name: string; phone?: string | null } | undefined
  >();
  const [draftWaitingListEntryId, setDraftWaitingListEntryId] = useState<string | undefined>();
  const [, startTransition] = useTransition();

  const loadRange = useCallback(async () => {
    const { from, to } = rangeForView(view, anchor);
    const result = await getAgendaRangeAction({
      from: from.toISOString(),
      to: to.toISOString(),
      professionalIds: selectedProfessionalIds,
      roomIds: selectedRoomIds.length > 0 ? selectedRoomIds : undefined,
      chairIds: selectedChairIds.length > 0 ? selectedChairIds : undefined,
      search: search.trim() || undefined,
      includeCanceled,
    });
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    setAppointments(result.data.appointments);
    setBlocks(result.data.blocks);
  }, [
    view,
    anchor,
    selectedProfessionalIds,
    selectedRoomIds,
    selectedChairIds,
    search,
    includeCanceled,
  ]);

  useEffect(() => {
    void (async () => {
      const boot = await getAgendaBootstrapAction();
      if (!boot.success) {
        toast.error(boot.error);
        setLoading(false);
        return;
      }
      setBootstrap(boot.data);
      setSelectedProfessionalIds(boot.data.professionals.map((p) => p.id));
      setSelectedRoomIds(boot.data.rooms.map((r) => r.id));
      setSelectedChairIds(boot.data.chairs.map((c) => c.id));
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (media.matches) setFiltersOpen(false);
    };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!bootstrap) return;
    const handle = setTimeout(() => {
      void loadRange();
    }, 120);
    return () => clearTimeout(handle);
  }, [bootstrap, loadRange]);

  const visibleDays = useMemo(() => {
    const { from, to } = rangeForView(view === "month" ? "week" : view, anchor);
    if (view === "day" || view === "timeline") return [new Date(anchor)];
    if (view === "month") return eachDayOfInterval(startOfWeek(startOfMonth(anchor)), endOfMonth(anchor));
    let days = eachDayOfInterval(from, to);
    if (!showWeekends) days = days.filter((d) => d.getDay() !== 0 && d.getDay() !== 6);
    return days;
  }, [view, anchor, showWeekends]);

  const title = useMemo(() => {
    if (view === "day" || view === "timeline") {
      return new Intl.DateTimeFormat("pt-BR", {
        weekday: "long",
        day: "2-digit",
        month: "long",
      }).format(anchor);
    }
    if (view === "month") {
      return new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(anchor);
    }
    const start = startOfWeek(anchor);
    const end = addDays(start, 6);
    const month = new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(end);
    const monthLabel = month.charAt(0).toUpperCase() + month.slice(1);
    return `De ${start.getDate()} a ${end.getDate()} de ${monthLabel} de ${end.getFullYear()}`;
  }, [view, anchor]);

  function toggle(list: string[], id: string, setter: (v: string[]) => void) {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }

  function openCreate(startsAt: Date, endsAt: Date, professionalId?: string) {
    if (!canManage) return;
    if (!bootstrap?.professionals.length) {
      toast.error("Cadastre um profissional em Configurações › Agenda antes de marcar a consulta.");
      return;
    }
    setDraftStart(startsAt);
    setDraftEnd(endsAt);
    setDraftProfessionalId(professionalId);
    setDraftDefaultPatient(undefined);
    setDraftWaitingListEntryId(undefined);
    setFormOpen(true);
  }

  function scheduleFromWaiting(item: {
    id: string;
    patientId: string;
    patientName: string;
    professionalId: string | null;
    preferredDate: string | null;
  }) {
    if (!canManage) return;
    const start = item.preferredDate
      ? floorPreferredStart(new Date(item.preferredDate))
      : floorPreferredStart(anchor);
    const end = new Date(start.getTime() + 30 * 60_000);
    setAnchor(start);
    setDraftStart(start);
    setDraftEnd(end);
    setDraftProfessionalId(item.professionalId ?? undefined);
    setDraftDefaultPatient({ id: item.patientId, name: item.patientName });
    setDraftWaitingListEntryId(item.id);
    setFormOpen(true);
  }

  function onReschedule(id: string, startsAt: Date, endsAt: Date) {
    if (!canManage) return;
    startTransition(async () => {
      const result = await rescheduleAppointmentAction({
        id,
        startsAt: startsAt.toISOString(),
        endsAt: endsAt.toISOString(),
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setAppointments((prev) => prev.map((a) => (a.id === id ? result.data : a)));
      if (selected?.id === id) setSelected(result.data);
      toast.success("Horário atualizado");
    });
  }

  if (loading || !bootstrap) return <PageSkeleton />;

  const professionalDayColumns = buildProfessionalDayColumns(anchor, bootstrap.professionals.filter((professional) => selectedProfessionalIds.includes(professional.id)), appointments);
  const sidebarShared = {
    anchor,
    onAnchorChange: setAnchor,
    professionals: bootstrap.professionals,
    rooms: bootstrap.rooms,
    chairs: bootstrap.chairs,
    selectedProfessionalIds,
    selectedRoomIds,
    selectedChairIds,
    onToggleProfessional: (id: string) =>
      toggle(selectedProfessionalIds, id, setSelectedProfessionalIds),
    onToggleRoom: (id: string) => toggle(selectedRoomIds, id, setSelectedRoomIds),
    onToggleChair: (id: string) => toggle(selectedChairIds, id, setSelectedChairIds),
    waitingList: bootstrap.waitingList,
    returnAlerts: bootstrap.returnAlerts,
    onReturnCompleted: (id: string) =>
      setBootstrap((prev) =>
        prev
          ? {
              ...prev,
              returnAlerts: prev.returnAlerts.filter((item) => item.id !== id),
            }
          : prev,
      ),
    onScheduleFromWaiting: scheduleFromWaiting,
    canManage,
  };

  const legendAppointments = appointments.filter(
    (appt) => new Date(appt.startsAt).toDateString() === anchor.toDateString(),
  );

  return (
    <AgendaFrame variant="app">
      <AgendaPageHeader
        canCreate={canManage}
        onCreate={() => openCreate(new Date(), new Date(Date.now() + 30 * 60_000))}
      />
      <header className="shrink-0">
        <AgendaToolbar
          view={view}
          onViewChange={setView}
          anchor={anchor}
          onAnchorChange={setAnchor}
          search={search}
          onSearchChange={setSearch}
          includeCanceled={includeCanceled}
          onIncludeCanceledChange={setIncludeCanceled}
          showWeekends={showWeekends}
          onShowWeekendsChange={setShowWeekends}
          showWaitingList={showWaitingList}
          onShowWaitingListChange={setShowWaitingList}
          showLunch={showLunch}
          onShowLunchChange={setShowLunch}
          dimPastAppointments={dimPastAppointments}
          onDimPastAppointmentsChange={setDimPastAppointments}
          onCreate={() => openCreate(new Date(), new Date(Date.now() + 30 * 60_000))}
          onOpenFilters={() => setFiltersOpen(true)}
          title={title}
          sidebarVisible={sidebarVisible}
          onToggleSidebar={() => setSidebarVisible((visible) => !visible)}
          canCreate={canManage}
        />
      </header>

      <div
        className={cn(
          "grid min-h-0 min-w-0 flex-1 grid-cols-1 overflow-hidden",
          sidebarVisible ? "lg:grid-cols-[minmax(0,1fr)_280px]" : "lg:grid-cols-1",
        )}
      >
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
          {bootstrap.professionals.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-card px-4 py-3 text-sm text-muted-foreground">
              A agenda precisa de um profissional cadastrado para marcar consultas.{" "}
              <Link href="/app/settings?tab=agenda" className="font-medium text-primary hover:underline">
                Cadastrar profissional
              </Link>
            </div>
          ) : null}
          {(view === "day" || view === "week" || view === "timeline") && (
            <TimeGrid
              days={
                view === "day"
                  ? professionalDayColumns
                  : view === "week"
                    ? buildProfessionalWeekColumns(visibleDays, bootstrap.professionals.filter((professional) => selectedProfessionalIds.includes(professional.id)), appointments)
                    : buildDayColumns(view === "timeline" ? [anchor] : visibleDays, appointments)
              }
              dense={view === "week"}
              groupByDate={view === "week"}
              gridStartHour={view === "day" ? 8 : undefined}
              gridEndHour={view === "day" ? 18 : undefined}
              appointments={appointments}
              blocks={blocks}
              dimPast={dimPastAppointments}
              showLunch={showLunch}
              focusDate={anchor}
              onSelectAppointment={(appt, anchorRect) => {
                setSelected(appt);
                setAppointmentAnchor(anchorRect ?? null);
                setSheetOpen(true);
              }}
              onCreateAt={openCreate}
              onReschedule={onReschedule}
            />
          )}

          {view === "month" && (
            <MonthView
              anchor={anchor}
              appointments={appointments}
              showWeekends={showWeekends}
              onSelectDay={setAnchor}
              onSelectAppointment={(appt) => {
                setSelected(appt);
                setSheetOpen(true);
              }}
            />
          )}

          {view === "list" && (
            <ListView
              appointments={appointments}
              canManage={canManage}
              hasProfessionals={bootstrap.professionals.length > 0}
              onCreate={() => openCreate(new Date(), new Date(Date.now() + 30 * 60_000))}
              onSelect={(appt) => {
                setSelected(appt);
                setSheetOpen(true);
              }}
            />
          )}
        </div>

        {sidebarVisible ? (
          <aside className="hidden min-h-0 flex-col border-l border-[#e3e8f0] bg-[#fbfcfe] lg:flex">
            <AgendaSidebar
              {...sidebarShared}
              touch
              showWaitingList={showWaitingList}
              includeCanceled={includeCanceled}
              onIncludeCanceledChange={setIncludeCanceled}
              appointmentsForLegend={legendAppointments}
              className="min-h-0 flex-1 overflow-y-auto px-3"
            />
          </aside>
        ) : null}
      </div>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent
          side="left"
          className="w-[min(20rem,calc(100vw-2.5rem))] gap-0 overflow-y-auto overscroll-contain bg-background p-3 pt-12 sm:max-w-[20rem]"
        >
          <SheetTitle className="px-1 pb-3 text-base">Filtros da agenda</SheetTitle>
          <SheetDescription className="sr-only">
            Profissionais, consultórios, status e opções de exibição.
          </SheetDescription>
          <AgendaSidebar
            {...sidebarShared}
            touch
            showWeekends={showWeekends}
            onShowWeekendsChange={setShowWeekends}
            showWaitingList={showWaitingList}
            includeCanceled={includeCanceled}
            onIncludeCanceledChange={setIncludeCanceled}
            appointmentsForLegend={legendAppointments}
          />
        </SheetContent>
      </Sheet>

      <AppointmentSheet
        appointment={selected}
        anchorRect={appointmentAnchor}
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setAppointmentAnchor(null);
        }}
        canManage={canManage}
        canViewFinance={canViewFinance}
        onUpdated={(appt) => {
          setSelected(appt);
          setAppointments((prev) => prev.map((a) => (a.id === appt.id ? appt : a)));
        }}
      />

      <AppointmentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        professionals={bootstrap.professionals}
        rooms={bootstrap.rooms}
        chairs={bootstrap.chairs}
        initialStart={draftStart}
        initialEnd={draftEnd}
        initialProfessionalId={draftProfessionalId}
        appointments={appointments}
        blocks={blocks}
        defaultPatient={draftDefaultPatient}
        waitingListEntryId={draftWaitingListEntryId}
        onCreated={(created) => {
          setAppointments((prev) => [...prev, ...created]);
          setDraftDefaultPatient(undefined);
          setDraftWaitingListEntryId(undefined);
          setBootstrap((prev) =>
            prev && draftWaitingListEntryId
              ? {
                  ...prev,
                  waitingList: prev.waitingList.filter((w) => w.id !== draftWaitingListEntryId),
                }
              : prev,
          );
          void loadRange();
        }}
      />
    </AgendaFrame>
  );
}

function floorPreferredStart(date: Date) {
  const next = new Date(date);
  next.setHours(9, 0, 0, 0);
  return next;
}

function MonthView({
  anchor,
  appointments,
  showWeekends,
  onSelectDay,
  onSelectAppointment,
}: {
  anchor: Date;
  appointments: AppointmentClientDTO[];
  showWeekends: boolean;
  onSelectDay: (date: Date) => void;
  onSelectAppointment: (appointment: AppointmentClientDTO) => void;
}) {
  const start = startOfWeek(startOfMonth(anchor));
  const end = endOfWeek(endOfMonth(anchor));
  const days = eachDayOfInterval(start, end).filter(
    (d) => showWeekends || (d.getDay() !== 0 && d.getDay() !== 6),
  );
  const cols = showWeekends ? 7 : 5;
  const headers = showWeekends
    ? ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]
    : ["Seg", "Ter", "Qua", "Qui", "Sex"];

  return (
    <div className="surface-card min-h-0 flex-1 overflow-auto">
      <div
        className="grid border-b border-border"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {headers.map((label) => (
          <div
            key={label}
            className="border-r border-border px-0.5 py-2 text-center text-[10px] font-medium text-muted-foreground last:border-r-0 sm:px-2 sm:text-[11px]"
          >
            {label}
          </div>
        ))}
      </div>
      <div
        className="grid"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {days.map((day) => {
          const items = appointments.filter(
            (a) => new Date(a.startsAt).toDateString() === day.toDateString(),
          );
          const inMonth = day.getMonth() === anchor.getMonth();
          const isToday = day.toDateString() === new Date().toDateString();
          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelectDay(day)}
              className={cn(
                "min-h-[4.75rem] border-b border-r border-border p-1 text-left last:border-r-0 hover:bg-muted/40 sm:min-h-[90px] sm:p-1.5 lg:min-h-[108px]",
                !inMonth && "opacity-40",
                isToday && "bg-brand-50/20",
              )}
            >
              <p
                className={cn(
                  "mb-1 grid size-6 place-items-center rounded-full text-[11px] font-medium",
                  isToday && "bg-primary text-white",
                )}
              >
                {day.getDate()}
              </p>
              <div className="space-y-0.5">
                {items.slice(0, 1).map((item) => (
                  <span
                    key={item.id}
                    role="presentation"
                    className="block w-full truncate rounded-sm px-1 py-0.5 text-left text-[10px] font-medium sm:hidden"
                    style={{
                      backgroundColor: `${item.professionalColor}22`,
                      borderLeft: `2px solid ${item.professionalColor}`,
                      color: "var(--foreground)",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectAppointment(item);
                    }}
                  >
                    {formatTime(item.startsAt)}
                  </span>
                ))}
                {items.slice(0, 3).map((item) => (
                  <span
                    key={`d-${item.id}`}
                    role="presentation"
                    className="hidden w-full truncate rounded-sm px-1 py-0.5 text-left text-[10px] font-medium sm:block"
                    style={{
                      backgroundColor: `${item.professionalColor}22`,
                      borderLeft: `2px solid ${item.professionalColor}`,
                      color: "var(--foreground)",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectAppointment(item);
                    }}
                  >
                    {formatTime(item.startsAt)} {item.patientName}
                  </span>
                ))}
                {items.length > 1 ? (
                  <p className="text-[10px] text-muted-foreground sm:hidden">+{items.length - 1}</p>
                ) : null}
                {items.length > 3 ? (
                  <p className="hidden text-[10px] text-muted-foreground sm:block">
                    +{items.length - 3}
                  </p>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ListView({
  appointments,
  onSelect,
  canManage,
  hasProfessionals,
  onCreate,
}: {
  appointments: AppointmentClientDTO[];
  onSelect: (appointment: AppointmentClientDTO) => void;
  canManage: boolean;
  hasProfessionals: boolean;
  onCreate: () => void;
}) {
  const sorted = [...appointments].sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
  );

  if (sorted.length === 0) {
    return (
      <EmptyState
        icon={CalendarDays}
        title={hasProfessionals ? "Nenhuma consulta neste período" : "Agenda ainda sem profissional"}
        description={
          hasProfessionals
            ? "Ajuste a data, os filtros ou crie a primeira consulta."
            : "Cadastre o profissional em Configurações › Agenda e depois marque o horário."
        }
        actionLabel={
          canManage ? (hasProfessionals ? "Nova consulta" : "Cadastrar profissional") : undefined
        }
        onAction={canManage && hasProfessionals ? onCreate : undefined}
        href={!hasProfessionals && canManage ? "/app/settings?tab=agenda" : undefined}
      />
    );
  }

  return (
    <div className="surface-card min-h-0 flex-1 overflow-auto">
      <div className="hidden grid-cols-[minmax(8rem,1.2fr)_minmax(10rem,1.1fr)_minmax(7rem,1fr)_110px] gap-3 border-b border-border px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground md:grid">
        <span>Paciente</span>
        <span>Horário</span>
        <span>Profissional</span>
        <span>Status</span>
      </div>
      {sorted.map((item) => {
        const status = STATUS_META[item.status];
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            className="flex w-full min-h-14 flex-col gap-1 border-b border-border px-4 py-3 text-left last:border-b-0 hover:bg-muted/40 md:grid md:min-h-0 md:grid-cols-[minmax(8rem,1.2fr)_minmax(10rem,1.1fr)_minmax(7rem,1fr)_110px] md:gap-3 md:py-2.5 md:text-sm"
          >
            <span className="min-w-0 truncate font-medium">
              {item.patientName}
              {item.procedure ? (
                <span className="block truncate text-xs text-muted-foreground">{item.procedure}</span>
              ) : null}
            </span>
            <span className="text-sm text-foreground">
              {formatDayLabel(new Date(item.startsAt))} · {formatTime(item.startsAt)}–
              {formatTime(item.endsAt)}
            </span>
            <span className="flex items-center gap-2 truncate text-sm">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.professionalColor }}
              />
              {item.professionalName}
            </span>
            <span className={cn("status-pill justify-self-start", status.tone)}>{status.label}</span>
          </button>
        );
      })}
    </div>
  );
}
