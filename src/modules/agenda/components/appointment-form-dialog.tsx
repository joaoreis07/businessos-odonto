"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { CalendarDays, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { createPatientAction, updatePatientAction } from "@/modules/patients/actions/patient.actions";
import {
  createAppointmentAction,
  createScheduleBlockAction,
  searchPatientsAction,
} from "../actions/agenda.actions";
import type {
  AppointmentClientDTO,
  ChairDTO,
  PatientLiteDTO,
  ProfessionalDTO,
  RoomDTO,
  ScheduleBlockClientDTO,
} from "../dto/agenda.dto";

const HOW_FOUND = ["Indicação", "Instagram", "Facebook", "Google", "Placa", "Site", "Outro"];
const CATEGORIES = ["Avaliação", "Consulta", "Retorno", "Emergência", "Procedimento", "Ortodontia"];
const CONFIRM_OPTIONS = ["Não enviar", "WhatsApp", "E-mail", "SMS"];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function slotKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function floorHalfHour(date: Date) {
  const next = new Date(date);
  next.setSeconds(0, 0);
  next.setMinutes(next.getMinutes() < 30 ? 0 : 30);
  return next;
}

function formatSlot(key: string) {
  return key.slice(11, 16);
}

function formatLongDate(isoDate: string) {
  const date = new Date(`${isoDate}T12:00:00`);
  const label = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(date);
  return label.replace(".", "");
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
}

export function AppointmentFormDialog({
  open,
  onOpenChange,
  professionals,
  rooms,
  chairs,
  initialStart,
  initialEnd,
  initialProfessionalId,
  appointments,
  blocks,
  onCreated,
  defaultPatient,
  waitingListEntryId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  professionals: ProfessionalDTO[];
  rooms: RoomDTO[];
  chairs: ChairDTO[];
  initialStart: Date;
  initialEnd: Date;
  initialProfessionalId?: string;
  appointments: AppointmentClientDTO[];
  blocks: ScheduleBlockClientDTO[];
  onCreated: (appointments: AppointmentClientDTO[]) => void;
  defaultPatient?: { id: string; name: string; phone?: string | null };
  waitingListEntryId?: string;
}) {
  void rooms;
  void chairs;
  void appointments;
  void blocks;
  void initialEnd;
  const [pending, startTransition] = useTransition();
  const [mode, setMode] = useState<"appointment" | "block">("appointment");
  const [patientMode, setPatientMode] = useState<"search" | "new" | "selected">("search");
  const [patientQuery, setPatientQuery] = useState("");
  const [matches, setMatches] = useState<PatientLiteDTO[]>([]);
  const [patientId, setPatientId] = useState<string | undefined>();
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [editingContact, setEditingContact] = useState(false);
  const [firstVisit, setFirstVisit] = useState(true);
  const [multiple, setMultiple] = useState(false);
  const [howFound, setHowFound] = useState("");
  const [notes, setNotes] = useState("");
  const [procedures, setProcedures] = useState<string[]>([]);
  const [procedureDraft, setProcedureDraft] = useState("");
  const [addingProcedure, setAddingProcedure] = useState(false);
  const [category, setCategory] = useState("");
  const [professionalId, setProfessionalId] = useState("");
  const [date, setDate] = useState("");
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [confirmation, setConfirmation] = useState("Não enviar");
  const [alertChannel, setAlertChannel] = useState("Não enviar");
  const [sendVia, setSendVia] = useState("");
  const [blockTitle, setBlockTitle] = useState("");

  useEffect(() => {
    if (!open) return;
    const start = floorHalfHour(initialStart);
    const key = slotKey(start);
    setMode("appointment");
    setPatientMode(defaultPatient ? "selected" : "search");
    setPatientQuery(defaultPatient?.name ?? "");
    setMatches([]);
    setPatientId(defaultPatient?.id);
    setPatientName(defaultPatient?.name ?? "");
    setPatientPhone(defaultPatient?.phone ?? "");
    setPatientEmail("");
    setEditingContact(false);
    setFirstVisit(!defaultPatient);
    setMultiple(false);
    setHowFound("");
    setNotes("");
    setProcedures([]);
    setProcedureDraft("");
    setAddingProcedure(false);
    setCategory("");
    setProfessionalId(initialProfessionalId ?? professionals[0]?.id ?? "");
    setDate(key.slice(0, 10));
    setSelectedSlots([key]);
    setConfirmation("Não enviar");
    setAlertChannel("Não enviar");
    setSendVia("");
    setBlockTitle("");
  }, [open, initialStart, initialProfessionalId, professionals, defaultPatient]);

  useEffect(() => {
    if (patientMode !== "search" || patientQuery.trim().length < 2) {
      setMatches([]);
      return;
    }
    const handle = setTimeout(() => {
      void searchPatientsAction(patientQuery).then((result) => {
        if (result.success) setMatches(result.data);
      });
    }, 220);
    return () => clearTimeout(handle);
  }, [patientQuery, patientMode]);

  const chips = useMemo(() => {
    const list: string[] = [];
    for (let hour = 8; hour <= 19; hour += 1) {
      list.push(`${date}T${pad(hour)}:00`);
      list.push(`${date}T${pad(hour)}:30`);
    }
    return list;
  }, [date]);

  const professional = professionals.find((item) => item.id === professionalId);

  function choosePatient(patient: PatientLiteDTO) {
    setPatientId(patient.id);
    setPatientName(patient.name);
    setPatientPhone(patient.phone ?? "");
    setPatientEmail(patient.email ?? "");
    setPatientQuery("");
    setMatches([]);
    setPatientMode("selected");
    setFirstVisit(false);
    setEditingContact(false);
  }

  function startNewPatient() {
    setPatientMode("new");
    setPatientId(undefined);
    setPatientName(patientQuery.trim());
    setMatches([]);
    setFirstVisit(true);
  }

  function clearPatient() {
    setPatientMode("search");
    setPatientId(undefined);
    setPatientName("");
    setPatientQuery("");
    setPatientPhone("");
    setPatientEmail("");
    setMatches([]);
  }

  function toggleSlot(key: string) {
    setSelectedSlots((current) => {
      if (current.includes(key)) return current.filter((item) => item !== key);
      return [...current, key].sort();
    });
  }

  function changeDate(nextDate: string) {
    setDate(nextDate);
    setSelectedSlots((current) => current.map((key) => `${nextDate}T${key.slice(11, 16)}`));
  }

  function addProcedure() {
    const value = procedureDraft.trim();
    if (!value) return;
    setProcedures((current) => [...current, value]);
    setProcedureDraft("");
    setAddingProcedure(false);
  }

  function submit() {
    startTransition(async () => {
      if (mode === "block") {
        const slot = selectedSlots[0];
        if (!slot) {
          toast.error("Selecione um horário");
          return;
        }
        const start = new Date(slot);
        const result = await createScheduleBlockAction({
          type: "BLOCK",
          title: blockTitle || "Compromisso",
          professionalId: professionalId || undefined,
          startsAt: start.toISOString(),
          endsAt: new Date(start.getTime() + 30 * 60_000).toISOString(),
        });
        if (!result.success) {
          toast.error(result.error);
          return;
        }
        toast.success("Compromisso criado");
        onOpenChange(false);
        return;
      }

      if (!selectedSlots.length) {
        toast.error("Selecione ao menos um horário");
        return;
      }

      let id = patientId;
      if (patientMode === "new") {
        const name = patientName.trim();
        if (name.length < 2) {
          toast.error("Informe o nome do paciente");
          return;
        }
        const created = await createPatientAction({
          fullName: name,
          phone: patientPhone,
          email: patientEmail,
          observations: [
            firstVisit ? "Primeira consulta" : "",
            howFound ? `Como conheceu: ${howFound}` : "",
          ].filter(Boolean).join(" · ") || undefined,
        });
        if (!created.success) {
          toast.error(created.error);
          return;
        }
        id = created.data.id;
      }

      if (!id) {
        toast.error("Selecione ou cadastre o paciente");
        return;
      }

      if (editingContact && patientMode === "selected") {
        const updated = await updatePatientAction({
          id,
          phone: patientPhone,
          email: patientEmail,
        });
        if (!updated.success) {
          toast.error(updated.error);
          return;
        }
      }

      const extraNotes = [
        notes.trim(),
        multiple ? "Múltiplos agendamentos" : "",
        firstVisit && patientMode === "selected" ? "Primeira consulta" : "",
        confirmation !== "Não enviar" ? `Confirmação: ${confirmation}` : "",
        alertChannel !== "Não enviar" ? `Alerta: ${alertChannel}` : "",
        sendVia ? `Enviar por: ${sendVia}` : "",
      ].filter(Boolean).join("\n");

      const slots = selectedSlots.map((key) => {
        const start = new Date(key);
        return {
          startsAt: start.toISOString(),
          endsAt: new Date(start.getTime() + 30 * 60_000).toISOString(),
        };
      });

      const result = await createAppointmentAction({
        patientId: id,
        professionalId,
        procedure: procedures.join(", ") || undefined,
        notes: extraNotes || undefined,
        title: category || undefined,
        startsAt: slots[0].startsAt,
        endsAt: slots[0].endsAt,
        slots,
        waitingListEntryId,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      onCreated(result.data);
      toast.success(result.data.length > 1 ? "Consultas criadas com sucesso!" : "Consulta criada com sucesso!");
      onOpenChange(false);
    });
  }

  const showDetails = mode === "block" || patientMode === "new" || patientMode === "selected";
  const rangeText = selectedSlots.length === 0
    ? ""
    : selectedSlots.length === 1
      ? `${formatSlot(selectedSlots[0])} - ${formatSlot(slotKey(new Date(new Date(selectedSlots[0]).getTime() + 30 * 60_000)))}`
      : selectedSlots.map((key) => formatSlot(key)).join(", ");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(92dvh,calc(100%-1.5rem))] w-[min(46rem,calc(100vw-1.5rem))] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <DialogHeader className="shrink-0 border-b border-border px-5 py-4 pr-12">
          <DialogTitle className="text-lg font-semibold">Nova consulta</DialogTitle>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <div className="mb-4 inline-flex rounded-lg bg-muted p-1" role="tablist" aria-label="Tipo de agendamento">
            <button type="button" role="tab" aria-selected={mode === "appointment"} className={`rounded-md px-4 py-1.5 text-sm font-medium ${mode === "appointment" ? "bg-background shadow-sm" : "text-muted-foreground"}`} onClick={() => setMode("appointment")}>Consulta</button>
            <button type="button" role="tab" aria-selected={mode === "block"} className={`rounded-md px-4 py-1.5 text-sm font-medium ${mode === "block" ? "bg-background shadow-sm" : "text-muted-foreground"}`} onClick={() => setMode("block")}>Compromisso</button>
          </div>

          {mode === "appointment" && patientMode === "search" ? (
            <div className="relative">
              <Input
                value={patientQuery}
                onChange={(event) => setPatientQuery(event.target.value)}
                placeholder="Nome do paciente"
                autoComplete="off"
                autoFocus
                className="h-11"
              />
              {patientQuery.trim() ? (
                <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-border bg-card shadow-lg">
                  <button type="button" className="flex min-h-11 w-full items-center gap-2 border-b border-border px-3 text-left text-sm hover:bg-muted/60" onClick={startNewPatient}>
                    <Plus className="size-4" /> Novo paciente: {patientQuery.trim()}
                  </button>
                  {matches.length > 0 ? <p className="px-3 pb-1 pt-2 text-xs text-muted-foreground">Pacientes</p> : null}
                  {matches.map((patient) => (
                    <button key={patient.id} type="button" className="flex min-h-11 w-full items-center gap-3 px-3 text-left text-sm hover:bg-muted/60" onClick={() => choosePatient(patient)}>
                      <span className="grid size-7 place-items-center rounded-full bg-muted text-[10px] font-semibold">{initials(patient.name)}</span>
                      {patient.name}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {mode === "appointment" && patientMode === "new" ? (
            <div className="space-y-4">
              <Input value={patientName} onChange={(event) => setPatientName(event.target.value)} placeholder="Nome do paciente" className="h-11" />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Celular</Label>
                  <Input value={patientPhone} onChange={(event) => setPatientPhone(event.target.value)} placeholder="(00) 0 0000-0000" className="h-11" />
                </div>
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input value={patientEmail} onChange={(event) => setPatientEmail(event.target.value)} placeholder="exemplo@email.com" className="h-11" />
                </div>
              </div>
            </div>
          ) : null}

          {mode === "appointment" && patientMode === "selected" ? (
            <div className="space-y-2">
              <div className="flex h-11 items-center rounded-lg border border-input px-3">
                <span className="min-w-0 flex-1 truncate font-medium">{patientName}</span>
                <button type="button" aria-label="Trocar paciente" className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted" onClick={clearPatient}>
                  <X className="size-4" />
                </button>
              </div>
              {editingContact ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input value={patientPhone} onChange={(event) => setPatientPhone(event.target.value)} placeholder="Celular" className="h-10" />
                  <Input value={patientEmail} onChange={(event) => setPatientEmail(event.target.value)} placeholder="Email" className="h-10" />
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                  <p>Celular: {patientPhone || "Não informado"} <span className="px-1">|</span> Email: {patientEmail || "Não informado"}</p>
                  <button type="button" className="font-medium text-foreground underline-offset-2 hover:underline" onClick={() => setEditingContact(true)}>Editar</button>
                </div>
              )}
            </div>
          ) : null}

          {mode === "block" ? (
            <Input value={blockTitle} onChange={(event) => setBlockTitle(event.target.value)} placeholder="Título do compromisso" className="h-11" />
          ) : null}

          {showDetails ? (
            <div className="mt-4 space-y-4">
              {mode === "appointment" ? (
                <>
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={firstVisit} onChange={(event) => setFirstVisit(event.target.checked)} className="size-4 accent-[#f47b20]" />
                      Primeira consulta
                    </label>
                    {patientMode === "new" ? (
                      <Select value={howFound || "none"} onValueChange={(value) => setHowFound(value === "none" ? "" : value)}>
                        <SelectTrigger className="h-9 w-44"><SelectValue placeholder="Como conheceu?" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Como conheceu?</SelectItem>
                          {HOW_FOUND.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    ) : null}
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={multiple} onChange={(event) => setMultiple(event.target.checked)} className="size-4 accent-[#f47b20]" />
                      Múltiplos agendamentos
                    </label>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Observações para consulta</Label>
                    <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} placeholder="Observações" />
                  </div>
                  {addingProcedure ? (
                    <div className="flex gap-2">
                      <Input value={procedureDraft} onChange={(event) => setProcedureDraft(event.target.value)} placeholder="Nome do procedimento" className="h-10" onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addProcedure(); } }} />
                      <Button type="button" variant="outline" className="h-10" onClick={addProcedure}>Adicionar</Button>
                    </div>
                  ) : (
                    <Button type="button" variant="outline" className="h-10" onClick={() => setAddingProcedure(true)}>
                      <Plus className="size-4" /> Adicionar procedimentos
                    </Button>
                  )}
                  {procedures.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {procedures.map((item) => (
                        <button key={item} type="button" className="rounded-full bg-muted px-3 py-1 text-xs" onClick={() => setProcedures((current) => current.filter((value) => value !== item))}>
                          {item} ×
                        </button>
                      ))}
                    </div>
                  ) : null}
                </>
              ) : null}

              <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>Data</Label>
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input type="date" className="h-11 pl-10" value={date} onChange={(event) => changeDate(event.target.value)} />
                  </div>
                  <p className="text-xs text-muted-foreground">{date ? formatLongDate(date) : ""}</p>
                </div>
                <div className="space-y-1.5">
                  <Label>Profissional</Label>
                  <Select value={professionalId} onValueChange={setProfessionalId}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      {professionals.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          <span className="mr-2 inline-grid size-5 place-items-center rounded-full text-[9px] font-bold text-white" style={{ backgroundColor: item.color }}>{initials(item.name)}</span>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {professional ? <p className="text-xs text-muted-foreground">{professional.name}</p> : null}
                </div>
                {mode === "appointment" ? (
                  <div className="space-y-1.5">
                    <Label>Categoria</Label>
                    <Select value={category || "none"} onValueChange={(value) => setCategory(value === "none" ? "" : value)}>
                      <SelectTrigger className="h-11"><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Selecione</SelectItem>
                        {CATEGORIES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                ) : <div />}
              </div>

              <section className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <Label>Horário</Label>
                  <span className="text-sm text-muted-foreground">{rangeText || "Selecione um horário"}</span>
                </div>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {chips.map((key) => {
                    const selected = selectedSlots.includes(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={selected}
                        className={`h-9 rounded-md border text-sm tabular-nums ${selected ? "border-[#1c8f4a] bg-[#1c8f4a] font-semibold text-white" : "border-border bg-background text-foreground hover:bg-muted"}`}
                        onClick={() => toggleSlot(key)}
                      >
                        {formatSlot(key)}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground">Clique em vários horários para o mesmo paciente. Outro paciente pode ocupar o mesmo horário.</p>
              </section>

              {mode === "appointment" ? (
                <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label>Confirmação</Label>
                    <Select value={confirmation} onValueChange={setConfirmation}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>{CONFIRM_OPTIONS.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Alerta de consulta</Label>
                    <Select value={alertChannel} onValueChange={setAlertChannel}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>{CONFIRM_OPTIONS.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Enviar por</Label>
                    <Select value={sendVia || "none"} onValueChange={(value) => setSendVia(value === "none" ? "" : value)}>
                      <SelectTrigger className="h-11"><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Selecione</SelectItem>
                        {CONFIRM_OPTIONS.filter((item) => item !== "Não enviar").map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <p className="sm:col-span-3 text-xs text-muted-foreground">Não é possível enviar alertas para agendamentos no mesmo dia, pois o envio automático ocorre às 7h da manhã.</p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <DialogFooter className="shrink-0 border-t border-border bg-card px-5 py-3">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button type="button" className="bg-[#f47b20] text-white hover:bg-[#e06d12]" onClick={submit} disabled={pending || !professionalId || (mode === "appointment" && patientMode === "search")}>
            {pending ? "Salvando..." : "Confirmar consulta"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
