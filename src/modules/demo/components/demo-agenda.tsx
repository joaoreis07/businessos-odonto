"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, MessageCircle, ClipboardPlus, DollarSign, MessageSquarePlus, Pencil, Printer, Search, Settings2, Tag, Trash2, UserRound, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/shared/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/shared/components/ui/sheet";
import { cn } from "@/shared/lib/utils";
import { AgendaBlockContent } from "@/modules/agenda/components/agenda-block-content";
import { AgendaFrame } from "@/modules/agenda/components/agenda-frame";
import gridStyles from "@/modules/agenda/components/time-grid.module.css";
import { formatBlockDuration } from "@/modules/agenda/utils/card-content";
import { STATUS_META } from "@/modules/agenda/utils/agenda.utils";
import { DEMO_AGENDA_SLOTS, DEMO_PROFESSIONALS, type DemoAppointment } from "../data";
import { DEMO_REFERENCE_APPOINTMENTS, getReferenceCardLanes, getReferenceLaneStyle } from "../agenda-reference-seed";
import { AppointmentFormDialog } from "../dialogs";
import { useDemoStore } from "../store";

const WEEK_BASE = new Date(2026, 9, 4);
const WEEKDAYS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
const TIMES = Array.from({ length: 21 }, (_, index) => `${String(8 + Math.floor(index / 2)).padStart(2, "0")}:${index % 2 ? "30" : "00"}`);
const ROW_PX = 40;
const COLORS: Record<string, string> = { marina: "#0066FF", thiago: "#16a34a", leonardo: "#d99a00", raissa: "#db2777", vitor: "#7c3aed" };
const PROFESSIONAL_BACKGROUNDS: Record<string, string> = { marina: "rgba(0,102,255,.055)", thiago: "rgba(22,163,74,.06)", leonardo: "rgba(234,179,8,.08)", raissa: "rgba(219,39,119,.055)", vitor: "rgba(124,58,237,.06)" };
const PROFESSIONAL_CARDS: Record<string, string> = { marina: "#dbe8ff", thiago: "#d8f3e1", leonardo: "#fdf0c2", raissa: "#fbdcea", vitor: "#e7dcfc" };
const PROFESSIONAL_TEXT: Record<string, string> = { marina: "#0a3a8a", thiago: "#0d5a2b", leonardo: "#6b4a00", raissa: "#82174a", vitor: "#4a1f99" };
const APPOINTMENT_STATUS_DOTS: Record<DemoAppointment["status"], string> = { SCHEDULED: "#4d94ff", CONFIRMED: "#0e9f8e", IN_PROGRESS: "#f59e0b", COMPLETED: "#5fb865", NO_SHOW: "#e5484d", CANCELED: "#9ca8be", WAITING: "#f59e0b" };

function dateAt(offset: number, day: number) {
  const date = new Date(WEEK_BASE);
  date.setDate(date.getDate() + offset * 7 + day);
  return date;
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export function DemoAgenda() {
  const { appointments, getPatient, saveAppointment } = useDemoStore();
  const [view, setView] = useState<"day" | "week">("week");
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState(3);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DemoAppointment | undefined>();
  const [detail, setDetail] = useState<DemoAppointment | null>(null);
  const [dualExample, setDualExample] = useState(false);
  const [referenceAppointments, setReferenceAppointments] = useState(DEMO_REFERENCE_APPOINTMENTS);
  const [detailPosition, setDetailPosition] = useState({ left: 8, top: 8 });
  const [defaults, setDefaults] = useState<Partial<DemoAppointment>>();
  const [selectedPros, setSelectedPros] = useState<string[]>(DEMO_PROFESSIONALS.map((pro) => pro.id));
  const [includeCanceled, setIncludeCanceled] = useState(false);
  const [showWaitlist, setShowWaitlist] = useState(true);
  const [showWeekends, setShowWeekends] = useState(true);
  const [dimPast, setDimPast] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [nowTop, setNowTop] = useState<number | null>(null);

  useEffect(() => {
    setSidebarOpen(window.localStorage.getItem("businessos-demo-agenda-sidebar") !== "closed");
  }, []);
  useEffect(() => {
    window.localStorage.setItem("businessos-demo-agenda-sidebar", sidebarOpen ? "open" : "closed");
  }, [sidebarOpen]);
  useEffect(() => {
    if (!detail) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setDetail(null); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [detail]);

  const filtered = useMemo(() => {
    const source = weekOffset === 0
      ? [...referenceAppointments, ...appointments.filter((item) => item.weekOffset === 0 && !item.id.startsWith("apt-w0-"))]
      : appointments;
    return source.filter((item) => item.weekOffset === weekOffset
      && (includeCanceled || item.status !== "CANCELED")
      && selectedPros.includes(item.professionalId)
      );
  }, [appointments, includeCanceled, referenceAppointments, selectedPros, weekOffset]);
  const weekDays = Array.from({ length: showWeekends ? 7 : 5 }, (_, index) => {
    const weekday = showWeekends ? index : index + 1;
    const date = dateAt(weekOffset, weekday);
    const dayAppointments = dualExample && weekday === 4 ? [] : filtered.filter((item) => item.day === weekday || (dualExample && weekday === 3 && item.day === 4));
    return { weekday, date, appointments: dayAppointments, count: dayAppointments.length };
  });
  const activeProfessionals = DEMO_PROFESSIONALS.filter((pro) => selectedPros.includes(pro.id));
  const scheduledProfessional = DEMO_PROFESSIONALS[selectedDay - 1];
  const visibleColumns = view === "week"
    ? weekDays.map((day) => {
      const dual = dualExample && day.weekday === 3;
      const ids = dual ? ["leonardo", "raissa"] as const : [];
      const areas = dual ? ids.map((professionalId) => ({ key: `day-${day.weekday}-${professionalId}`, day: day.weekday, date: day.date, appointments: day.appointments.filter((item) => item.professionalId === professionalId), professionalId, background: PROFESSIONAL_BACKGROUNDS[professionalId], color: COLORS[professionalId], professionalName: DEMO_PROFESSIONALS.find((pro) => pro.id === professionalId)!.name })) : [{ key: `day-${day.weekday}`, day: day.weekday, date: day.date, appointments: day.appointments, professionalId: DEMO_PROFESSIONALS[day.weekday - 1]?.id, background: day.weekday === 0 || day.weekday === 6 ? "stripes" : (day.appointments.length ? PROFESSIONAL_BACKGROUNDS[day.appointments[0].professionalId] : "stripes"), color: COLORS[DEMO_PROFESSIONALS[day.weekday - 1]?.id ?? ""] ?? "#c9d1de", professionalName: day.appointments[0]?.professionalName }];
      const names = areas.map((area) => area.professionalName).filter(Boolean);
      const counts = areas.map((area) => area.appointments.length);
      return { key: `day-${day.weekday}`, label: WEEKDAYS[day.weekday], date: day.date, appointments: day.appointments, color: areas.length > 1 ? `linear-gradient(90deg,${COLORS.leonardo} 0 50%,${COLORS.raissa} 50% 100%)` : areas[0].color, background: areas[0].background, count: day.count, professionalId: areas[0].professionalId, professionalName: names.join(" · "), areas, areaCount: areas.length, countLabel: dual ? `${counts[0]} + ${counts[1]} pacientes` : day.count ? `${day.count} pacientes` : "—" };
    })
    : [scheduledProfessional].filter((pro): pro is (typeof DEMO_PROFESSIONALS)[number] => Boolean(pro && activeProfessionals.some((active) => active.id === pro.id))).map((pro) => {
      const area = { key: pro.id, day: selectedDay, date: dateAt(weekOffset, selectedDay), appointments: filtered.filter((item) => item.day === selectedDay && item.professionalId === pro.id), professionalId: pro.id, color: COLORS[pro.id], background: PROFESSIONAL_BACKGROUNDS[pro.id], professionalName: pro.name };
      return { key: pro.id, label: pro.name, date: dateAt(weekOffset, selectedDay), color: area.color, background: area.background, professionalId: pro.id, professionalName: pro.name, count: area.appointments.length, appointments: area.appointments, areas: [area], areaCount: 1, countLabel: `${area.appointments.length} pacientes` };
    });
  const areaColumns = visibleColumns.flatMap((column) => column.areas);
  const monthTitle = (date: Date) => { const value = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(date); return value.charAt(0).toLocaleUpperCase("pt-BR") + value.slice(1); };
  const title = view === "week"
    ? `De ${dateAt(weekOffset, 0).getDate()} a ${dateAt(weekOffset, 6).getDate()} de ${monthTitle(dateAt(weekOffset, 0))}`
    : `${WEEKDAYS[selectedDay]}, ${String(dateAt(weekOffset, selectedDay).getDate()).padStart(2, "0")} de ${monthTitle(dateAt(weekOffset, selectedDay))}`;
  const weekTrackCount = weekDays.length + (dualExample ? 1 : 0);
  const dayRatio = (showWeekends ? 3 : 2) / weekTrackCount;
  const dayWidthRatio = (dualExample ? 2 : 1) / weekTrackCount;
  const nowLineLeft = view === "week" ? `calc(${3.25 * (1 - dayRatio)}rem + ${dayRatio * 100}%)` : "3.25rem";
  const nowLineWidth = view === "week" ? `calc(${dayWidthRatio * 100}% - ${3.25 * dayWidthRatio}rem)` : "calc(100% - 3.25rem)";

  useEffect(() => {
    setNowTop(weekOffset === 0 && (view === "week" || selectedDay === 3) ? ((14 * 60 + 13) - 8 * 60) * (ROW_PX / 30) : null);
  }, [selectedDay, showWeekends, view, weekOffset]);

  function openNew(partial?: Partial<DemoAppointment>) {
    setDetail(null);
    setEditing(undefined);
    setDefaults({ weekOffset, day: selectedDay, time: "09:00", ...partial });
    setFormOpen(true);
  }
  function setStatus(item: DemoAppointment, status: DemoAppointment["status"]) {
    if (item.id.startsWith("agenda-reference-")) {
      setReferenceAppointments((current) => current.map((appointment) => appointment.id === item.id ? { ...appointment, status } : appointment));
      setDetail({ ...item, status });
      return;
    }
    saveAppointment({ patientId: item.patientId, professionalId: item.professionalId, day: item.day, time: item.time, procedure: item.procedure, weekOffset: item.weekOffset, status }, item.id);
    setDetail({ ...item, status });
  }

  const sidebar = (
    <div className="flex min-h-0 flex-col overflow-y-auto border-r border-[#e3e8f0] bg-[#fbfcfe] text-[#1b2536]">
      <section className="border-b border-[#e3e8f0] px-3 py-3">
        <div className="mb-2 flex h-8 items-center justify-between"><Button variant="ghost" size="icon" className="size-8" aria-label="Mês anterior"><ChevronLeft className="size-4" /></Button><p className="text-sm font-medium capitalize">{new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(dateAt(weekOffset, selectedDay))}</p><Button variant="ghost" size="icon" className="size-8" aria-label="Próximo mês"><ChevronRight className="size-4" /></Button></div>
        <div className="grid grid-cols-7 text-center text-[11px] text-muted-foreground">{["dom", "seg", "ter", "qua", "qui", "sex", "sáb"].map((day) => <span key={day} className="py-1">{day}</span>)}</div>
        <div className="grid grid-cols-7">{Array.from({ length: 35 }, (_, index) => {
          const dayNumber = index - 3;
          const shown = dayNumber > 0 && dayNumber <= 31;
          const selected = dayNumber === dateAt(weekOffset, selectedDay).getDate();
          const inSelectedWeek = shown && dayNumber >= dateAt(weekOffset, 0).getDate() && dayNumber <= dateAt(weekOffset, 6).getDate();
          return <button key={index} type="button" onClick={() => { if (shown) { setSelectedDay(new Date(2026, 9, dayNumber).getDay()); setView("day"); } }} className={cn("mx-auto grid size-8 place-items-center rounded-md text-xs", selected ? "bg-[#0066FF] font-semibold text-white" : inSelectedWeek ? "bg-[#e5efff] text-slate-800" : shown ? "text-slate-800 hover:bg-slate-100" : "text-slate-400")}>{shown ? dayNumber : index < 4 ? 27 + index : "·"}</button>;
        })}</div>
      </section>
      <section className="border-b border-[#e3e8f0] px-4 py-3"><div className="mb-2 flex items-center justify-between"><h3 className="text-[12.5px] font-semibold">Profissionais</h3><button className="text-xs text-[#6b778c]" onClick={() => setSelectedPros(selectedPros.length === DEMO_PROFESSIONALS.length ? [] : DEMO_PROFESSIONALS.map((pro) => pro.id))}>Todos ⌃</button></div><div className="space-y-1">{DEMO_PROFESSIONALS.map((pro) => { const checked = selectedPros.includes(pro.id); return <label key={pro.id} className="flex h-7 cursor-pointer items-center gap-2 text-[13px]"><button type="button" role="checkbox" aria-checked={checked} aria-label={pro.name} onClick={() => setSelectedPros((current) => checked ? current.filter((id) => id !== pro.id) : [...current, pro.id])} className="grid size-4 shrink-0 place-items-center rounded-[4px] border text-[11px] font-bold text-white" style={{ backgroundColor: checked ? COLORS[pro.id] : "#fff", borderColor: COLORS[pro.id], color: checked ? "#fff" : "transparent" }}>{checked ? "✓" : ""}</button><span className="truncate">{pro.name}</span></label>; })}</div></section>
      {showWaitlist ? <section className="px-4 py-3"><div className="mb-2 flex items-center justify-between"><h3 className="text-[12.5px] font-semibold">Alertas de retorno</h3><div className="flex items-center gap-2 text-[#6b778c]"><Search className="size-4" /><ChevronDown className="size-3" /></div></div>{[["Carlos Alberto F.","20/09"],["Rosiane Rocha Lopes","07/10"],["Wilson Matozinho","07/10"],["Cleuselina da Silva","05/09"],["Osvaldo Vitor de M.","11/07"],["Diogo Silva Lopes","11/07"]].map(([name,date])=><div key={name} className="flex justify-between border-b border-dashed border-[#e3e8f0] py-[5px] text-xs"><span className="truncate">{name}</span><small className="text-[#6b778c]">{date}</small></div>)}</section> : null}
    </div>
  );

  return (
    <AgendaFrame
      variant="demo"
      className="bg-[var(--nivora-page)]"
      style={{ fontFamily: "Segoe UI, Inter, system-ui, sans-serif", fontSize: 13, lineHeight: 1.3 }}
    >
      <div className="shrink-0 border-b border-[var(--nivora-border)] bg-[var(--nivora-page)] px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-[-0.03em] text-foreground sm:text-[1.625rem]">Agenda</h1>
            <p className="mt-1 text-sm text-muted-foreground">Gerencie os agendamentos da sua clínica.</p>
          </div>
          <Button
            type="button"
            onClick={() => openNew()}
            className="h-10 shrink-0 bg-primary px-4 font-semibold text-white hover:bg-primary-hover"
          >
            + Novo agendamento
          </Button>
        </div>
      </div>
      <div className="flex h-[50px] shrink-0 items-center gap-[10px] border-b border-[var(--nivora-border)] bg-white px-[14px]">
        <div className={cn("flex shrink-0 items-center", sidebarOpen ? "w-[246px] justify-between" : "w-auto gap-[10px]")}>
          <Button onClick={() => openNew()} className="h-8 bg-primary px-[14px] font-semibold text-white hover:bg-primary-hover lg:hidden">Novo <ChevronDown className="ml-1 size-3" /></Button>
          <Button variant="ghost" size="icon" className="size-8 shrink-0" onClick={() => setSidebarOpen((open) => !open)} aria-label={sidebarOpen ? "Recolher sidebar" : "Reabrir sidebar"}><span className="text-lg">◧</span></Button>
        </div>
        <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}><SheetTrigger asChild><Button variant="outline" size="icon" className="lg:hidden" aria-label="Filtros da agenda"><Settings2 className="size-4" /></Button></SheetTrigger><SheetContent side="left" className="w-[min(20rem,calc(100vw-2rem))] p-0"><SheetTitle className="sr-only">Filtros da agenda</SheetTitle><SheetDescription className="sr-only">Calendário e profissionais</SheetDescription>{sidebar}</SheetContent></Sheet>
        <Button variant="ghost" size="icon" className="size-8" onClick={() => setWeekOffset((value) => value - (view === "week" ? 1 : 0))} aria-label="Período anterior"><ChevronLeft className="size-4" /></Button>
        <Button variant="outline" className="h-8 border-[var(--nivora-border)] px-3 text-primary" onClick={() => { setWeekOffset(0); setSelectedDay(3); }}>Hoje</Button>
        <Button variant="ghost" size="icon" className="size-8" onClick={() => setWeekOffset((value) => value + (view === "week" ? 1 : 0))} aria-label="Próximo período"><ChevronRight className="size-4" /></Button>
        <h2 className="truncate pl-1 text-base font-semibold text-[#1b2536]">{title}</h2>
        <Button variant="ghost" size="icon" className="size-8" aria-label="Atualizar agenda" onClick={() => setWeekOffset(0)}>⟳</Button>
        <div className="flex-1" />
        <select aria-label="Visualização" value={view} onChange={(event) => setView(event.target.value as "day" | "week")} className="h-8 w-[120px] rounded-[7px] border border-[var(--nivora-border)] bg-white px-3 text-[13px]"><option value="day">Dia ▾</option><option value="week">Semana ▾</option></select>
        <Button variant="ghost" size="icon" className="size-8" aria-label="Imprimir agenda" onClick={() => window.print()}><Printer className="size-4" /></Button>
        <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8" aria-label="Configurações da agenda"><Settings2 className="size-4" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-72"><DropdownMenuLabel className="font-normal text-muted-foreground">Configurações</DropdownMenuLabel><DropdownMenuCheckboxItem checked={includeCanceled} onCheckedChange={setIncludeCanceled}>Mostrar desmarcações</DropdownMenuCheckboxItem><DropdownMenuCheckboxItem checked={showWaitlist} onCheckedChange={setShowWaitlist}>Mostrar lista de espera</DropdownMenuCheckboxItem><DropdownMenuCheckboxItem checked={showWeekends} onCheckedChange={setShowWeekends}>Mostrar sábado e domingo</DropdownMenuCheckboxItem><DropdownMenuCheckboxItem checked={dimPast} onCheckedChange={setDimPast}>Reduzir brilho de eventos passados</DropdownMenuCheckboxItem><DropdownMenuCheckboxItem checked={dualExample} onCheckedChange={setDualExample}>Exemplo: 2 profissionais no dia</DropdownMenuCheckboxItem><DropdownMenuSeparator /><DropdownMenuLabel className="font-normal text-muted-foreground">Outras opções</DropdownMenuLabel><button type="button" onClick={() => window.print()} className="flex h-9 w-full items-center gap-2 rounded-sm px-2 text-sm hover:bg-accent"><Printer className="size-4" />Imprimir agenda</button></DropdownMenuContent></DropdownMenu>
      </div>
      <div className={cn("grid min-h-0 flex-1 grid-cols-1 overflow-hidden", sidebarOpen && "lg:grid-cols-[270px_minmax(0,1fr)]")}>
        <aside className={cn("min-h-0", sidebarOpen ? "hidden lg:block" : "hidden")}>{sidebar}</aside>
        <main className="flex min-h-0 min-w-0 flex-col">
          <div className={cn("min-h-0 flex-1 overflow-x-auto overflow-y-auto", gridStyles.scroller)}>
            <div
              className="grid min-w-[760px]"
              style={{ gridTemplateColumns: `3.25rem repeat(${areaColumns.length}, minmax(5.25rem,1fr))` }}
            >
              <div
                className="sticky top-0 z-20 grid h-[66px] border-b border-slate-200 bg-white"
                style={{ gridColumn: "1 / -1", gridTemplateColumns: `3.25rem repeat(${areaColumns.length}, minmax(5.25rem,1fr))` }}
              >
                <div className="border-b-4 border-slate-200" />
                {view === "week" ? weekDays.map((day) => {
                  const column = visibleColumns.find((item) => item.key === `day-${day.weekday}`)!;
                  return (
                    <button
                      key={`header-${day.weekday}`}
                      type="button"
                      onClick={() => { setSelectedDay(day.weekday); setView("day"); }}
                      className="flex h-[66px] flex-col items-center justify-center border-b border-l border-slate-200 bg-white text-center"
                      style={{ gridColumn: `span ${column.areaCount}`, borderBottomColor: day.count ? (COLORS[day.appointments[0]?.professionalId] ?? "#c9d1de") : "#c9d1de" }}
                    >
                      <span className="absolute inset-x-0 top-0 h-1" style={{ background: column.color }} />
                      <span className="text-sm font-semibold text-slate-900">{WEEKDAYS[day.weekday]}, <span className={cn(day.date.toDateString() === new Date(2026, 9, 7).toDateString() && weekOffset === 0 && "inline-grid size-5 place-items-center rounded-full bg-[#0066FF] text-[11px] text-white")}>{String(day.date.getDate()).padStart(2, "0")}</span></span>
                      <span className="max-w-full truncate px-1 text-[10px] text-slate-500" style={{ color: column.professionalId ? PROFESSIONAL_TEXT[column.professionalId] : "#8a95a8" }}>{column.professionalName ?? "Sem atendimento"}</span>
                      <span className="text-xs text-slate-500">{column.countLabel}</span>
                    </button>
                  );
                }) : visibleColumns.map((column) => (
                  <div key={`header-${column.key}`} className="flex h-[66px] flex-col items-center justify-center border-b border-l border-slate-200 bg-slate-50 text-center" style={{ borderTop: `4px solid ${column.color}` }}>
                    <span className="max-w-full truncate px-1 text-sm font-semibold text-slate-900">{column.label}</span>
                    <span className="text-xs text-slate-500">{column.count ? `${column.count} pacientes` : "—"}</span>
                  </div>
                ))}
              </div>
              <div
                className="relative col-span-full mt-[10px] grid"
                style={{ gridTemplateColumns: `3.25rem repeat(${areaColumns.length}, minmax(5.25rem,1fr))`, gridTemplateRows: `repeat(${TIMES.length - 1}, ${ROW_PX}px)` }}
              >
                {TIMES.map((time, row) => <span key={`t-${time}`} className="sticky left-0 z-30 bg-white pr-1.5 text-right text-[11px] leading-none tabular-nums text-slate-400" style={{ gridRow: row + 1, gridColumn: 1, alignSelf: "start", marginTop: row === 0 ? 2 : -6 }}>{time}</span>)}
                {TIMES.slice(0, -1).map((time, row) => areaColumns.map((column, col) => <button key={`${column.key}-${time}`} type="button" title="Clique para criar um agendamento" aria-label={`Clique para criar um agendamento às ${time}`} onClick={() => openNew({ day: column.day, time: time as (typeof DEMO_AGENDA_SLOTS)[number], weekOffset, professionalId: column.professionalId as DemoAppointment["professionalId"] | undefined })} className="border-l border-transparent hover:brightness-[0.98]" style={{ gridRow: row + 1, gridColumn: col + 2, backgroundColor: column.background === "stripes" ? "#fff" : column.background, backgroundImage: column.background === "stripes" ? "repeating-linear-gradient(135deg,#f3f4f7 0,#f3f4f7 8px,#eceef3 8px,#eceef3 9px)" : undefined, borderLeftStyle: column.key.endsWith("raissa") && dualExample ? "dashed" : undefined, borderLeftColor: column.key.endsWith("raissa") && dualExample ? "#cbd3e0" : "#e3e8f0" }} />))}
                {areaColumns.flatMap((column, col) => getReferenceCardLanes(column.appointments).map(({ item, lane, laneCount }) => { const laneStyle = getReferenceLaneStyle(lane, laneCount); const cardRow = Math.floor(item.start); const rowOffset = item.start - cardRow; const cardRowSpan = Math.ceil(rowOffset + item.span); const cardTop = Math.round(rowOffset * ROW_PX) + 1; const cardHeight = Math.max(1, Math.round(item.span * ROW_PX) - 2); return <button key={item.id} type="button" onClick={(event) => { const rect = event.currentTarget.getBoundingClientRect(); const width = 596 * .68; const height = 557 * .68; let left = rect.right + 10; if (left + width > window.innerWidth - 8) left = rect.left - width - 10; setDetailPosition({ left: Math.max(8, left), top: Math.max(8, Math.min(rect.top, window.innerHeight - height - 8)) }); setDetail(item); }} className={cn("z-[1] flex min-w-0 flex-col overflow-hidden rounded-md border-l-[4px] px-1.5 py-[3px] text-left shadow-[0_1px_2px_rgba(20,30,50,.12)] hover:z-[9]", detail?.id === item.id && "outline outline-2 outline-[#1b2536] outline-offset-1", dimPast && item.status === "COMPLETED" && "opacity-70")} style={{ gridRow: `${cardRow} / span ${Math.max(1, cardRowSpan)}`, gridColumn: col + 2, width: `calc(${laneStyle.width}% - 6px)`, marginLeft: `calc(${laneStyle.left}% + 3px)`, zIndex: detail?.id === item.id ? 9 : laneStyle.zIndex, height: `${cardHeight}px`, marginTop: cardTop, alignSelf: "start", justifySelf: "start", backgroundColor: PROFESSIONAL_CARDS[item.professionalId], borderColor: COLORS[item.professionalId], color: PROFESSIONAL_TEXT[item.professionalId] }}><AgendaBlockContent name={item.patientName} timeRange={`${item.time}–${item.endTime ?? ""}`} facts={{ heightPx: cardHeight, narrow: laneStyle.width <= 40, statusLabel: STATUS_META[item.status].label, procedure: item.procedure, financialPending: item.financialOk === false, note: item.notes, phone: item.patientPhone, durationLabel: item.endTime ? formatBlockDuration(item.time, item.endTime) : null }} /></button>; }))}
                {TIMES.map((time, row) => <div key={`line-${time}`} className="pointer-events-none z-[2] border-t" style={{ gridRow: row + 1, gridColumn: "2 / -1", borderTopColor: row % 2 ? "rgba(120,135,160,.14)" : "rgba(120,135,160,.3)" }} />)}
                {nowTop != null ? <><div className="pointer-events-none absolute z-20 h-0.5 bg-[#e5322d]" style={{ top: nowTop, left: nowLineLeft, width: nowLineWidth }}><span className="absolute -left-1 -top-[3px] size-2 rounded-full bg-[#e5322d]" /></div><span className="pointer-events-none absolute left-1 z-30 w-[46px] -translate-y-1/2 rounded bg-[#e5322d] py-px text-center text-[10.5px] font-bold leading-[14px] text-white" style={{ top: nowTop }}>14:13</span></> : null}
              </div>
            </div>
          </div>
        </main>
      </div>
      {detail ? <div className="fixed inset-0 z-50" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetail(null); }} onKeyDown={(event) => { if (event.key === "Escape") setDetail(null); }}><section role="dialog" aria-label={`Detalhes do agendamento de ${detail.patientName}`} className="absolute overflow-hidden rounded-xl border border-[#dfe3ea] bg-white text-[#333e55] shadow-[0_14px_40px_rgba(15,30,60,.28)]" style={{ left: detailPosition.left, top: detailPosition.top, width: 596, transform: "scale(.68)", transformOrigin: "top left", fontFamily: "Inter, Segoe UI, Roboto, system-ui, sans-serif" }}>
        <div className="h-4 bg-[#0e7a71]" />
        <div className="flex h-[105px] items-center gap-[30px] border-b border-[#e4e7ee] px-7"><div className="grid size-[70px] shrink-0 place-items-center rounded-full bg-[#f0f0f2] text-[22px] font-medium text-[#8a5a33]">{initials(detail.patientName)}</div><div className="min-w-0 flex-1"><div className="truncate text-2xl font-bold uppercase tracking-[.2px] text-[#1f2a44]">{detail.patientName}</div><div className="mt-1 text-lg text-[#4d576c]">{detail.patientPhone ?? getPatient(detail.patientId)?.phone ?? "Telefone não informado"}</div></div><button type="button" onClick={() => setDetail(null)} aria-label="Fechar detalhes" className="grid size-[34px] shrink-0 place-items-center"><X className="size-[22px]" /></button></div>
        <div className="flex h-[78px] items-center gap-5 px-7"><div className="grid size-10 place-items-center rounded-[10px] bg-[#eef1f6]"><UserRound className="size-[22px]" /></div><a href={`/demonstracao/pacientes/${detail.patientId}`} className="font-bold text-[#f26a21]">Prontuário</a><div className="ml-auto flex gap-2"><button aria-label="WhatsApp" className="grid size-10 place-items-center rounded-[10px] bg-[#f1f2f5]"><MessageCircle className="size-[22px]" /></button><button aria-label="Novo registro" className="grid size-10 place-items-center rounded-[10px] bg-[#f1f2f5]"><ClipboardPlus className="size-[22px]" /></button><button aria-label="Financeiro" className="grid size-10 place-items-center rounded-[10px] bg-[#f1f2f5]"><DollarSign className="size-[22px]" /></button></div></div>
        {detail.notes ? <div className="mx-7 mt-[7px] flex h-11 items-center gap-5 rounded-lg bg-[#eef1f6] px-3"><MessageSquarePlus className="size-5" /><span><b>Observações:</b> {detail.notes}</span></div> : null}
        <div className={cn("mx-7 mt-[33px] grid h-[38px] place-items-center rounded-md text-base font-bold text-white", detail.financialOk === false ? "bg-[#c27a00]" : "bg-[#137a3a]")}>{detail.financialOk === false ? "Financeiro pendente" : "Financeiro OK"}</div>
        <div className="flex h-10 items-center gap-5 px-7" style={{ marginTop: 32 }}><div className="grid size-10 place-items-center rounded-[10px] bg-[#eef1f6]"><CalendarDays className="size-[22px]" /></div><div className="min-w-0 flex-1"><b className="block truncate text-[16.5px]">{WEEKDAYS[detail.day].slice(0, 3)}, {String(dateAt(detail.weekOffset, detail.day).getDate()).padStart(2, "0")} de Outubro | {detail.time} – {detail.endTime ?? ""}</b><span className="block truncate text-base uppercase text-[#5c667a]">{detail.professionalName}</span></div><button aria-label="Editar agendamento" onClick={() => { setEditing(detail); setDefaults(undefined); setDetail(null); setFormOpen(true); }} className="grid size-10 place-items-center rounded-[10px] bg-[#f1f2f5]"><Pencil className="size-[22px]" /></button><button aria-label="Cancelar agendamento" onClick={() => setStatus(detail, "CANCELED")} className="grid size-10 place-items-center rounded-[10px] bg-[#f1f2f5]"><X className="size-[22px] text-slate-400" /></button><button aria-label="Excluir agendamento" onClick={() => setDetail(null)} className="grid size-10 place-items-center rounded-[10px] bg-[#f1f2f5]"><Trash2 className="size-[22px] text-red-300" /></button></div>
        <div className="mx-7 mt-[34px] flex h-[45px] items-center gap-3 rounded-lg border border-[#dfe3ea] px-5 text-sm text-[#5c667a]"><Tag className="size-5" /><span>Categoria &amp; Marcadores</span><b className="ml-auto text-base text-blue-700">Adicionar</b></div>
        <div className="mt-[21px] flex h-16 items-center justify-between bg-[#edf1f7] px-[38px] text-sm font-semibold leading-6 text-[#3f4a5f]"><span>Agendado por <b>JOÃO GABRIEL SILVA REIS</b> em<br />02/10/2026 às 09:51</span><span className="relative block h-10 w-36 shrink-0"><span aria-hidden="true" className="pointer-events-none absolute left-[11px] top-[11px] z-10 size-[18px] rounded-full" style={{ backgroundColor: APPOINTMENT_STATUS_DOTS[detail.status] }} /><select aria-label="Status do agendamento" value={detail.status} onChange={(event) => setStatus(detail, event.target.value as DemoAppointment["status"])} className="h-10 w-36 rounded-md border border-[#9ca8be] bg-white pl-[42px] pr-7 text-[15px] font-medium"><option value="SCHEDULED">Agendado</option><option value="CONFIRMED">Confirmado</option><option value="IN_PROGRESS">Em atendimento</option><option value="COMPLETED">Atendido</option><option value="NO_SHOW">Faltou</option></select></span></div>
      </section></div> : null}
      <AppointmentFormDialog open={formOpen} onOpenChange={setFormOpen} appointment={editing} defaults={defaults} />
    </AgendaFrame>
  );
}
