"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { AppointmentStatus } from "@prisma/client";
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
  defaults?: Partial<Pick<DemoAppointment, "patientId" | "day" | "time" | "weekOffset" | "procedure">>;
}) {
  const { patients, saveAppointment } = useDemoStore();
  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [professionalId, setProfessionalId] =
    useState<(typeof DEMO_PROFESSIONALS)[number]["id"]>("marina");
  const [day, setDay] = useState(1);
  const [time, setTime] = useState("09:00");
  const [procedure, setProcedure] = useState("Avaliação");
  const [status, setStatus] = useState<AppointmentStatus>("SCHEDULED");
  const [weekOffset, setWeekOffset] = useState(0);

  useEffect(() => {
    if (!open) return;
    setPatientId(appointment?.patientId ?? defaults?.patientId ?? patients[0]?.id ?? "");
    setProfessionalId(appointment?.professionalId ?? "marina");
    setDay(appointment?.day ?? defaults?.day ?? 1);
    setTime(appointment?.time ?? defaults?.time ?? "09:00");
    setProcedure(appointment?.procedure ?? defaults?.procedure ?? "Avaliação");
    setStatus(appointment?.status ?? "SCHEDULED");
    setWeekOffset(appointment?.weekOffset ?? defaults?.weekOffset ?? 0);
  }, [appointment, defaults, open, patients]);

  function submit() {
    if (!patientId) return;
    saveAppointment(
      { patientId, professionalId, day, time, procedure, weekOffset, status },
      appointment?.id,
    );
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{appointment ? "Consulta" : "Nova consulta"}</DialogTitle>
          <DialogDescription>Agende como na clínica real. Nada é gravado fora da demonstração.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <Field label="Paciente">
            <select className={SELECT_CLASS} value={patientId} onChange={(event) => setPatientId(event.target.value)}>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Profissional">
            <select
              className={SELECT_CLASS}
              value={professionalId}
              onChange={(event) => setProfessionalId(event.target.value as (typeof DEMO_PROFESSIONALS)[number]["id"])}
            >
              {DEMO_PROFESSIONALS.map((pro) => (
                <option key={pro.id} value={pro.id}>
                  {pro.name}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Dia">
              <select className={SELECT_CLASS} value={day} onChange={(event) => setDay(Number(event.target.value))}>
                <option value={1}>Segunda</option>
                <option value={2}>Terça</option>
                <option value={3}>Quarta</option>
                <option value={4}>Quinta</option>
                <option value={5}>Sexta</option>
              </select>
            </Field>
            <Field label="Horário">
              <select className={SELECT_CLASS} value={time} onChange={(event) => setTime(event.target.value)}>
                {DEMO_AGENDA_SLOTS.slice(0, -1).map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Procedimento">
            <Input value={procedure} onChange={(event) => setProcedure(event.target.value)} />
          </Field>
          {appointment ? (
            <Field label="Status">
              <select
                className={SELECT_CLASS}
                value={status}
                onChange={(event) => setStatus(event.target.value as AppointmentStatus)}
              >
                {(Object.keys(STATUS_META) as AppointmentStatus[]).map((key) => (
                  <option key={key} value={key}>
                    {STATUS_META[key].label}
                  </option>
                ))}
              </select>
            </Field>
          ) : null}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={submit} disabled={!patientId}>
            Salvar
          </Button>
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
