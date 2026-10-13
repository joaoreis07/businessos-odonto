"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { AppointmentStatus } from "@prisma/client";
import { CalendarDays, Plus, Search, X } from "lucide-react";
import { STATUS_META } from "@/modules/agenda/utils/agenda.utils";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { notifyDemoSaved } from "./blocked";
import {
  DEMO_AGENDA_SLOTS,
  DEMO_PROFESSIONALS,
  type DemoAppointment,
  type DemoPatient,
} from "./data";
import { useDemoStore } from "./store";

const SELECT_CLASS =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}

export function PatientFormDialog({
  open,
  onOpenChange,
  patient,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: DemoPatient;
  onCreated?: (id: string) => void;
}) {
  const { upsertPatient } = useDemoStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [profession, setProfession] = useState("");
  const [status, setStatus] = useState<DemoPatient["status"]>("ACTIVE");

  useEffect(() => {
    if (!open) return;
    setName(patient?.name ?? "");
    setPhone(patient?.phone ?? "");
    setEmail(patient?.email ?? "");
    setBirthDate(patient?.birthDate ?? "");
    setProfession(patient?.profession ?? "");
    setStatus(patient?.status ?? "ACTIVE");
  }, [open, patient]);

  function submit() {
    if (!name.trim()) return;
    const id = upsertPatient(
      { name, phone, email, birthDate, profession, status },
      patient?.id,
    );
    onOpenChange(false);
    if (!patient) onCreated?.(id);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{patient ? "Editar paciente" : "Novo paciente"}</DialogTitle>
          <DialogDescription>Os dados ficam só nesta demonstração.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <Field label="Nome">
            <Input value={name} onChange={(event) => setName(event.target.value)} autoFocus />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Telefone">
              <Input value={phone} onChange={(event) => setPhone(event.target.value)} />
            </Field>
            <Field label="Nascimento">
              <Input
                value={birthDate}
                onChange={(event) => setBirthDate(event.target.value)}
                placeholder="14/06/1984"
              />
            </Field>
          </div>
          <Field label="E-mail">
            <Input value={email} onChange={(event) => setEmail(event.target.value)} />
          </Field>
          <Field label="Profissão">
            <Input value={profession} onChange={(event) => setProfession(event.target.value)} />
          </Field>
          <Field label="Status">
            <select className={SELECT_CLASS} value={status} onChange={(event) => setStatus(event.target.value as DemoPatient["status"])}>
              <option value="ACTIVE">Ativo</option>
              <option value="INACTIVE">Inativo</option>
            </select>
          </Field>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={submit} disabled={!name.trim()}>
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AppointmentFormDialog({
  open,
  onOpenChange,
  appointment,
  defaults,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment?: DemoAppointment;
  defaults?: Partial<Pick<DemoAppointment, "patientId" | "professionalId" | "day" | "time" | "weekOffset" | "procedure">>;
}) {
  const { patients, saveAppointment, upsertPatient } = useDemoStore();
  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [patientSearch, setPatientSearch] = useState("");
  const [professionalId, setProfessionalId] =
    useState<(typeof DEMO_PROFESSIONALS)[number]["id"]>("marina");
  const [day, setDay] = useState(1);
  const [times, setTimes] = useState<string[]>(["09:00"]);
  const [patientMode, setPatientMode] = useState<"search" | "new" | "selected">("search");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [firstVisit, setFirstVisit] = useState(false);
  const [procedure, setProcedure] = useState("Avaliação");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<AppointmentStatus>("SCHEDULED");
  const [weekOffset, setWeekOffset] = useState(0);
  const [step, setStep] = useState<"patient" | "details">("patient");

  useEffect(() => {
    if (!open) return;
    setPatientId(appointment?.patientId ?? defaults?.patientId ?? "");
    setProfessionalId(appointment?.professionalId ?? defaults?.professionalId ?? "marina");
    setDay(appointment?.day ?? defaults?.day ?? 1);
    setTimes([appointment?.time ?? defaults?.time ?? "09:00"]);
    setProcedure(appointment?.procedure ?? defaults?.procedure ?? "");
    setNotes(appointment?.notes ?? "");
    setStatus(appointment?.status ?? "SCHEDULED");
    setWeekOffset(appointment?.weekOffset ?? defaults?.weekOffset ?? 0);
    setPatientSearch("");
    setNewName("");
    setNewPhone("");
    setNewEmail("");
    setFirstVisit(false);
    setPatientMode(appointment || defaults?.patientId ? "selected" : "search");
    setStep(appointment || defaults?.patientId ? "details" : "patient");
  }, [appointment, defaults, open]);

  const matches = useMemo(() => {
    const normalized = patientSearch.trim().toLocaleLowerCase("pt-BR");
    if (normalized.length < 2) return [];
    return patients.filter((patient) => `${patient.name} ${patient.preferredName}`.toLocaleLowerCase("pt-BR").includes(normalized)).slice(0, 6);
  }, [patientSearch, patients]);

  const selectedPatient = patients.find((patient) => patient.id === patientId);
  function choosePatient(id: string) {
    setPatientId(id);
    setPatientMode("selected");
    setStep("details");
  }

  function startNewPatient() {
    setNewName(patientSearch.trim());
    setPatientMode("new");
    setFirstVisit(true);
    setStep("details");
  }

  function toggleTime(slot: string) {
    setTimes((current) => (current.includes(slot) ? current.filter((item) => item !== slot) : [...current, slot].sort()));
  }

  function bookedRanges(selected: string[]) {
    const ranges: { time: (typeof DEMO_AGENDA_SLOTS)[number]; span: number }[] = [];
    for (const slot of [...selected].sort()) {
      const previous = ranges.at(-1);
      if (previous && DEMO_AGENDA_SLOTS[DEMO_AGENDA_SLOTS.indexOf(previous.time) + previous.span] === slot) {
        previous.span += 1;
        continue;
      }
      ranges.push({ time: slot as (typeof DEMO_AGENDA_SLOTS)[number], span: 1 });
    }
    return ranges;
  }

  function submit() {
    let id = patientId;
    if (patientMode === "new") {
      const name = newName.trim();
      if (name.length < 2) return;
      id = upsertPatient({
        name,
        phone: newPhone,
        email: newEmail,
        birthDate: "",
        profession: "",
        status: "ACTIVE",
      });
      setPatientId(id);
    }
    if (!id || times.length === 0) return;
    const ranges = bookedRanges(times);
    ranges.forEach((range, index) => {
      saveAppointment(
        {
          patientId: id,
          professionalId,
          day,
          time: range.time,
          span: range.span,
          procedure: procedure || "Avaliação",
          notes: [notes, firstVisit ? "Primeira consulta" : ""].filter(Boolean).join("\n"),
          weekOffset,
          status,
        },
        index === 0 ? appointment?.id : undefined,
        { silent: true },
      );
    });
    notifyDemoSaved(ranges.length > 1 ? "Consultas criadas com sucesso!" : "Consulta criada com sucesso!");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] w-[min(64rem,calc(100vw-2rem))] flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl">
        <DialogHeader className="shrink-0 border-b px-6 py-4 pr-12">
          <DialogTitle className="text-xl">{appointment ? "Consulta" : "Nova consulta"}</DialogTitle>
          <DialogDescription>Escolha o paciente e os dados do horário.</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {step === "patient" ? (
            <div className="mx-auto max-w-3xl">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input autoFocus value={patientSearch} onChange={(event) => setPatientSearch(event.target.value)} placeholder="Buscar paciente" className="h-14 pl-12 pr-12 text-base" />
                {patientSearch ? <button type="button" aria-label="Limpar busca" className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-2 text-muted-foreground hover:bg-muted" onClick={() => setPatientSearch("")}><X className="size-4" /></button> : null}
              </div>
              <div className="mt-1 overflow-hidden rounded-lg border bg-card shadow-sm">
                {patientSearch.trim().length >= 2 ? <button type="button" className="flex min-h-12 w-full items-center gap-3 border-b px-4 text-left text-sm hover:bg-muted/60" onClick={startNewPatient}><Plus className="size-4" />Novo paciente: {patientSearch.trim()}</button> : <p className="px-4 py-4 text-sm text-muted-foreground">Digite pelo menos 2 letras para buscar um paciente.</p>}
                {matches.map((patient) => <button key={patient.id} type="button" className="flex min-h-12 w-full items-center gap-3 px-4 text-left text-sm hover:bg-muted/60" onClick={() => choosePatient(patient.id)}><span className="grid size-7 place-items-center rounded-full bg-muted text-[10px] font-semibold">{patient.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span>{patient.name}</button>)}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {patientMode === "new" ? (
                <section className="grid gap-3 sm:grid-cols-2">
                  <Field label="Nome"><Input value={newName} onChange={(event) => setNewName(event.target.value)} /></Field>
                  <Field label="Celular"><Input value={newPhone} onChange={(event) => setNewPhone(event.target.value)} placeholder="(00) 00000-0000" /></Field>
                  <Field label="E-mail"><Input value={newEmail} onChange={(event) => setNewEmail(event.target.value)} /></Field>
                  <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" checked={firstVisit} onChange={(event) => setFirstVisit(event.target.checked)} />Primeira consulta</label>
                </section>
              ) : (
                <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3">
                  <div className="min-w-0"><p className="truncate font-semibold">{selectedPatient?.name}</p><p className="mt-1 text-sm text-muted-foreground">Celular: {selectedPatient?.phone || "Não informado"} <span className="px-1">|</span> Email: {selectedPatient?.email || "Não informado"}</p></div>
                  <Button type="button" variant="link" onClick={() => { setStep("patient"); setPatientMode("search"); }}>Trocar paciente</Button>
                </section>
              )}
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)]">
                <div className="space-y-5">
                  <Field label="Observações para consulta"><Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Observações" /></Field>
                  <Field label="Procedimento"><Input value={procedure} onChange={(event) => setProcedure(event.target.value)} placeholder="Avaliação, limpeza..." /></Field>
                  {appointment ? <Field label="Status"><select className={SELECT_CLASS} value={status} onChange={(event) => setStatus(event.target.value as AppointmentStatus)}>{(Object.keys(STATUS_META) as AppointmentStatus[]).map((key) => <option key={key} value={key}>{STATUS_META[key].label}</option>)}</select></Field> : null}
                </div>
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                    <Field label="Data"><div className="relative"><CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><select className={`${SELECT_CLASS} pl-10`} value={day} onChange={(event) => setDay(Number(event.target.value))}><option value={0}>04 out, 2026</option><option value={1}>05 out, 2026</option><option value={2}>06 out, 2026</option><option value={3}>07 out, 2026</option><option value={4}>08 out, 2026</option><option value={5}>09 out, 2026</option><option value={6}>10 out, 2026</option></select></div></Field>
                    <Field label="Profissional"><select className={SELECT_CLASS} value={professionalId} onChange={(event) => setProfessionalId(event.target.value as (typeof DEMO_PROFESSIONALS)[number]["id"])}>{DEMO_PROFESSIONALS.map((pro) => <option key={pro.id} value={pro.id}>{pro.name}</option>)}</select></Field>
                  </div>
                  <section className="space-y-2">
                    <div className="flex items-center justify-between"><span className="text-sm font-medium">Horários</span><span className="text-xs text-muted-foreground">{times.length} selecionado{times.length === 1 ? "" : "s"}</span></div>
                    <div className="grid grid-cols-4 gap-2">{DEMO_AGENDA_SLOTS.slice(0, -1).map((slot) => {
                      const selected = times.includes(slot);
                      return <Button key={slot} type="button" size="sm" variant="outline" className="h-9 min-h-9 px-2 text-xs tabular-nums text-white" style={selected ? { backgroundColor: "#1c8f4a", borderColor: "#1c8f4a" } : undefined} onClick={() => toggleTime(slot)}>{slot}</Button>;
                    })}</div>
                    <p className="text-xs text-muted-foreground">Cada horário tem 30 minutos. Se a consulta precisar de mais tempo, marque os horários seguidos — eles viram um bloco só, e a grade continua de 30 em 30.</p>
                  </section>
                </div>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          {step === "details" ? <Button type="button" onClick={submit} disabled={patientMode === "new" ? newName.trim().length < 2 || times.length === 0 : !patientId} className="text-white" style={{ backgroundColor: "#f47b20" }}>{appointment ? "Salvar alterações" : "Confirmar consulta"}</Button> : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function NoteDialog({
  open,
  onOpenChange,
  patientId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId: string;
}) {
  const { addNote } = useDemoStore();
  const [body, setBody] = useState("");

  useEffect(() => {
    if (open) setBody("");
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova anotação</DialogTitle>
          <DialogDescription>A nota entra na ficha deste paciente, só nesta sessão.</DialogDescription>
        </DialogHeader>
        <Textarea value={body} onChange={(event) => setBody(event.target.value)} rows={5} autoFocus />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            type="button"
            disabled={!body.trim()}
            onClick={() => {
              addNote(patientId, body);
              onOpenChange(false);
            }}
          >
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function NamePromptDialog({
  open,
  onOpenChange,
  title,
  description,
  label,
  placeholder,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  label: string;
  placeholder: string;
  onSubmit: (value: string) => void;
}) {
  const [value, setValue] = useState("");

  useEffect(() => {
    if (open) setValue("");
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Field label={label}>
          <Input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={placeholder}
            autoFocus
          />
        </Field>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={() => {
              onSubmit(value);
              onOpenChange(false);
            }}
          >
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function PreviewDialog({
  open,
  onOpenChange,
  title,
  body,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  body: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Pré-visualização da demonstração.</DialogDescription>
        </DialogHeader>
        <p className="rounded-lg border border-border bg-muted/40 px-3 py-3 text-sm leading-6 text-foreground">
          {body}
        </p>
      </DialogContent>
    </Dialog>
  );
}

export function ContactDialog({
  open,
  onOpenChange,
  patient,
  channel,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: DemoPatient;
  channel: "whatsapp" | "phone" | "email";
}) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!open || !patient) return;
    if (channel === "whatsapp") {
      setMessage(`Olá, ${patient.preferredName}. Aqui é da clínica. Passando para confirmar seu horário.`);
    } else if (channel === "email") {
      setMessage(`Olá, ${patient.preferredName}. Segue o contato da clínica em demonstração.`);
    } else {
      setMessage("");
    }
  }, [channel, open, patient]);

  if (!patient) return null;

  const current = patient;
  const title =
    channel === "whatsapp" ? "WhatsApp" : channel === "phone" ? "Ligação" : "E-mail";

  function send() {
    notifyDemoSaved(
      channel === "phone" ? `Ligação iniciada para ${current.name}` : `${title} enviado para ${current.name}`,
    );
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {title} · {current.name}
          </DialogTitle>
          <DialogDescription>
            {channel === "phone"
              ? `Ligar para ${current.phone}. A ligação é simulada nesta demonstração.`
              : channel === "email"
                ? `Enviar para ${current.email}. Nenhum e-mail real sai daqui.`
                : `Conversar no ${current.phone}. Nenhuma mensagem real é enviada.`}
          </DialogDescription>
        </DialogHeader>
        {channel === "phone" ? (
          <p className="text-sm text-foreground">
            Pronto para ligar para <strong>{current.phone}</strong>.
          </p>
        ) : (
          <Textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={5} />
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={send}>
            {channel === "phone" ? "Ligar" : "Enviar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TreatmentFormDialog({
  open,
  onOpenChange,
  patientId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId?: string;
}) {
  const { patients, addTreatment } = useDemoStore();
  const [selectedId, setSelectedId] = useState(patientId ?? patients[0]?.id ?? "");
  const [name, setName] = useState("");
  const [procedure, setProcedure] = useState("Avaliação");
  const [teeth, setTeeth] = useState("");

  useEffect(() => {
    if (!open) return;
    setSelectedId(patientId ?? patients[0]?.id ?? "");
    setName("");
    setProcedure("Avaliação");
    setTeeth("");
  }, [open, patientId, patients]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo plano</DialogTitle>
          <DialogDescription>Crie o plano clínico neste paciente demonstrativo.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          {patientId ? null : (
            <Field label="Paciente">
              <select className={SELECT_CLASS} value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label="Nome do plano">
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Reabilitação oral" />
          </Field>
          <Field label="Primeiro procedimento">
            <Input value={procedure} onChange={(event) => setProcedure(event.target.value)} />
          </Field>
          <Field label="Dente / face">
            <Input value={teeth} onChange={(event) => setTeeth(event.target.value)} placeholder="16 (OD)" />
          </Field>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            type="button"
            disabled={!selectedId}
            onClick={() => {
              addTreatment({ patientId: selectedId, name, procedure, teeth });
              onOpenChange(false);
            }}
          >
            Criar plano
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function BudgetFormDialog({
  open,
  onOpenChange,
  patientId,
  title,
  procedure,
  teeth,
  value,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId?: string;
  title?: string;
  procedure?: string;
  teeth?: string;
  value?: number;
}) {
  const { patients, addBudget } = useDemoStore();
  const [selectedId, setSelectedId] = useState(patientId ?? patients[0]?.id ?? "");
  const [budgetTitle, setBudgetTitle] = useState(title ?? "");
  const [budgetProcedure, setBudgetProcedure] = useState(procedure ?? "Avaliação");
  const [budgetTeeth, setBudgetTeeth] = useState(teeth ?? "");
  const [budgetValue, setBudgetValue] = useState(String(value ?? 680));

  useEffect(() => {
    if (!open) return;
    setSelectedId(patientId ?? patients[0]?.id ?? "");
    setBudgetTitle(title ?? "");
    setBudgetProcedure(procedure ?? "Avaliação");
    setBudgetTeeth(teeth ?? "");
    setBudgetValue(String(value ?? 680));
  }, [open, patientId, patients, procedure, teeth, title, value]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo orçamento</DialogTitle>
          <DialogDescription>A proposta entra na lista e gera uma parcela em aberto.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          {patientId ? null : (
            <Field label="Paciente">
              <select className={SELECT_CLASS} value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label="Título">
            <Input value={budgetTitle} onChange={(event) => setBudgetTitle(event.target.value)} placeholder="Reabilitação" />
          </Field>
          <Field label="Procedimento">
            <Input value={budgetProcedure} onChange={(event) => setBudgetProcedure(event.target.value)} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Dente / face">
              <Input value={budgetTeeth} onChange={(event) => setBudgetTeeth(event.target.value)} placeholder="16 (OD)" />
            </Field>
            <Field label="Valor (R$)">
              <Input
                type="number"
                min={0}
                value={budgetValue}
                onChange={(event) => setBudgetValue(event.target.value)}
              />
            </Field>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            type="button"
            disabled={!selectedId}
            onClick={() => {
              addBudget({
                patientId: selectedId,
                title: budgetTitle,
                procedure: budgetProcedure,
                teeth: budgetTeeth,
                value: Number(budgetValue) || 0,
              });
              onOpenChange(false);
            }}
          >
            Criar orçamento
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ProfileDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { userName, clinicName, saveProfile } = useDemoStore();
  const [name, setName] = useState(userName);

  useEffect(() => {
    if (open) setName(userName);
  }, [open, userName]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Meu perfil</DialogTitle>
          <DialogDescription>
            Você está na {clinicName}. Altere o nome para testar a saudação e o menu.
          </DialogDescription>
        </DialogHeader>
        <Field label="Nome">
          <Input value={name} onChange={(event) => setName(event.target.value)} autoFocus />
        </Field>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={() => {
              saveProfile(name);
              onOpenChange(false);
            }}
          >
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
