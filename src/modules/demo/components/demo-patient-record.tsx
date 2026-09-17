"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  FileText,
  Folder,
  History,
  Images,
  LayoutDashboard,
  MessageCircle,
  Pencil,
  Phone,
  Receipt,
  Smile,
  Stethoscope,
  StickyNote,
} from "lucide-react";
import { GENDER_LABELS, MARITAL_LABELS } from "@/modules/patients/utils/patient.utils";
import { PatientAvatar } from "@/modules/patients/components/patient-avatar";
import { PatientStatusBadge } from "@/modules/patients/components/patient-status-badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { SectionCard } from "@/shared/components/section-card";
import { STATUS_META } from "@/modules/agenda/utils/agenda.utils";
import { cn } from "@/shared/lib/utils";
import { DEMO_ANAMNESIS, moneyBrl, type DemoAnamnesis, type DemoFileItem, type DemoPatient } from "../data";
import {
  ContactDialog,
  NamePromptDialog,
  NoteDialog,
  PatientFormDialog,
  PreviewDialog,
} from "../dialogs";
import { useDemoStore } from "../store";
import { DemoBudgets } from "./demo-budgets";
import { DemoFinance } from "./demo-finance";
import { DemoOdontogram } from "./demo-odontogram";
import { DemoTreatments } from "./demo-treatments";

const TAB_TRIGGER =
  "inline-flex h-11 shrink-0 snap-start flex-row items-center gap-1.5 rounded-none border-0 border-b-2 border-transparent bg-transparent px-2.5 text-[13px] font-medium whitespace-nowrap text-muted-foreground shadow-none transition hover:text-foreground sm:px-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:shadow-none";

const TABS = [
  { value: "resumo", label: "Resumo", icon: LayoutDashboard },
  { value: "agenda", label: "Agenda", icon: CalendarDays },
  { value: "tratamentos", label: "Tratamentos", icon: Stethoscope },
  { value: "orcamentos", label: "Orçamentos", icon: FileText },
  { value: "financeiro", label: "Financeiro", icon: CircleDollarSign },
  { value: "documentos", label: "Documentos", icon: Folder },
  { value: "anotacoes", label: "Anotações", icon: StickyNote },
  { value: "historico", label: "Histórico", icon: History },
  { value: "odontograma", label: "Odontograma", icon: Smile },
  { value: "anamnese", label: "Anamnese", icon: ClipboardList },
  { value: "exames", label: "Exames", icon: Images },
  { value: "recibos", label: "Recibos", icon: Receipt },
] as const;

type TabValue = (typeof TABS)[number]["value"];

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-3 border-b border-border/60 py-2 last:border-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="truncate text-sm text-foreground">{value || "—"}</dd>
    </div>
  );
}

function EditableField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-3 border-b border-border/60 py-2 last:border-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <Input value={value} onChange={(event) => onChange(event.target.value)} className="h-9" />
    </label>
  );
}

export function DemoPatientRecord({ id }: { id: string }) {
  const store = useDemoStore();
  const patient = store.getPatient(id);
  const [tab, setTab] = useState<TabValue>("resumo");
  const [editOpen, setEditOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [contact, setContact] = useState<"whatsapp" | "phone" | "email" | null>(null);
  const [preview, setPreview] = useState<{ title: string; body: string } | null>(null);
  const [docOpen, setDocOpen] = useState(false);
  const [examOpen, setExamOpen] = useState(false);
  const [anamnesis, setAnamnesis] = useState<DemoAnamnesis>(
    () => store.anamnesis[id] ?? { ...DEMO_ANAMNESIS },
  );

  useEffect(() => {
    setAnamnesis(store.anamnesis[id] ?? { ...DEMO_ANAMNESIS });
  }, [id, store.anamnesis]);

  const appointments = useMemo(
    () => store.appointments.filter((item) => item.patientId === id),
    [id, store.appointments],
  );
  const notes = store.notes.filter((item) => item.patientId === id);
  const history = store.history.filter((item) => item.patientId === id);
  const documents = store.documents.filter((item) => item.patientId === id);
  const exams = store.exams.filter((item) => item.patientId === id);
  const receipts = store.receipts.filter((item) => item.patientId === id);

  if (!patient) {
    return (
      <div className="surface-card p-6">
        <p className="font-medium text-foreground">Paciente demonstrativo não encontrado.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Esta ficha não existe na demonstração e não consulta clínicas reais.
        </p>
        <Button asChild className="mt-4 min-h-10 sm:min-h-8">
          <Link href="/demonstracao/pacientes">Voltar para Pacientes</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-4">
      <PatientHeader
        patient={patient}
        onWhatsApp={() => setContact("whatsapp")}
        onCall={() => setContact("phone")}
        onEdit={() => setEditOpen(true)}
      />

      <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)} className="min-w-0">
        <div className="min-w-0 overflow-x-auto overscroll-x-contain border-b border-border [scrollbar-width:thin]">
          <TabsList className="h-auto w-max justify-start gap-0 rounded-none bg-transparent p-0">
            {TABS.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value} className={TAB_TRIGGER}>
                <Icon className="size-3.5" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="resumo" className="mt-4">
          <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(220px,0.82fr)_minmax(0,1.18fr)]">
            <SectionCard title="Dados do paciente">
              <dl>
                <Field label="CPF" value="•••.•••.•••-••" />
                <Field label="Estado civil" value={MARITAL_LABELS[patient.maritalStatus]} />
                <Field label="Profissão" value={patient.profession} />
                <Field label="Convênio" value={patient.insurance} />
                <Field label="Alergias" value={patient.allergies} />
                <Field label="Observações" value={patient.observations} />
              </dl>
            </SectionCard>
            <SectionCard title="Contato">
              <dl>
                <Field label="Telefone" value={patient.phone} />
                <Field label="E-mail" value={patient.email} />
                <Field label="Última consulta" value={patient.lastVisit} />
              </dl>
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="agenda" className="mt-4">
          <SectionCard title="Agenda">
            {appointments.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma consulta neste paciente.</p>
            ) : (
              <ul className="space-y-2">
                {appointments.map((item) => (
                  <li key={item.id} className="flex min-w-0 items-center gap-3 rounded-lg border border-border px-3 py-2">
                    <span className="w-14 shrink-0 font-mono text-sm font-semibold text-primary">{item.time}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-foreground">{item.procedure}</span>
                      <span className="block truncate text-xs text-muted-foreground">{item.professionalName}</span>
                    </span>
                    <span className={cn("status-pill", STATUS_META[item.status].tone)}>
                      {STATUS_META[item.status].label}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="tratamentos" className="mt-4">
          <DemoTreatments patientId={patient.id} />
        </TabsContent>

        <TabsContent value="orcamentos" className="mt-4">
          <DemoBudgets patientId={patient.id} />
        </TabsContent>

        <TabsContent value="financeiro" className="mt-4">
          <DemoFinance patientId={patient.id} />
        </TabsContent>

        <TabsContent value="documentos" className="mt-4">
          <FileList
            title="Documentos"
            empty="Nenhum documento neste paciente."
            items={documents}
            actionLabel="Enviar documento"
            onAction={() => setDocOpen(true)}
            onOpen={(item) => setPreview({ title: item.name, body: item.body })}
          />
        </TabsContent>

        <TabsContent value="anotacoes" className="mt-4">
          <SectionCard
            title="Anotações"
            action={
              <Button type="button" size="sm" className="min-h-10 sm:min-h-8" onClick={() => setNoteOpen(true)}>
                Nova anotação
              </Button>
            }
          >
            {notes.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma anotação ainda.</p>
            ) : (
              <ul className="space-y-3">
                {notes.map((note) => (
                  <li key={note.id} className="rounded-lg border border-border px-3 py-2.5">
                    <p className="text-xs text-muted-foreground">
                      {note.at} · {note.author}
                    </p>
                    <p className="mt-1 text-sm text-foreground">{note.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="historico" className="mt-4">
          <SectionCard title="Histórico">
            {history.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum evento neste paciente.</p>
            ) : (
              <ol className="space-y-3">
                {history.map((item) => (
                  <li key={item.id} className="flex gap-3">
                    <span className="w-24 shrink-0 text-xs text-muted-foreground">{item.at}</span>
                    <span>
                      <span className="block text-sm font-medium text-foreground">{item.title}</span>
                      <span className="text-xs text-muted-foreground">{item.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="odontograma" className="mt-4">
          <DemoOdontogram patientId={patient.id} patientName={patient.name} />
        </TabsContent>

        <TabsContent value="anamnese" className="mt-4">
          <SectionCard
            title="Anamnese"
            action={
              <Button
                type="button"
                size="sm"
                className="min-h-10 sm:min-h-8"
                onClick={() => store.saveAnamnesis(patient.id, anamnesis)}
              >
                Salvar anamnese
              </Button>
            }
          >
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Saúde</h3>
                <div className="mt-2">
                  <EditableField label="Alergias" value={anamnesis.allergies} onChange={(value) => setAnamnesis((current) => ({ ...current, allergies: value }))} />
                  <EditableField label="Medicamentos em uso" value={anamnesis.medications} onChange={(value) => setAnamnesis((current) => ({ ...current, medications: value }))} />
                  <EditableField label="Doenças / condições" value={anamnesis.diseases} onChange={(value) => setAnamnesis((current) => ({ ...current, diseases: value }))} />
                  <EditableField label="Cirurgias anteriores" value={anamnesis.surgeries} onChange={(value) => setAnamnesis((current) => ({ ...current, surgeries: value }))} />
                  <EditableField label="Histórico médico" value={anamnesis.medicalHistory} onChange={(value) => setAnamnesis((current) => ({ ...current, medicalHistory: value }))} />
                  <EditableField label="Histórico odontológico" value={anamnesis.dentalHistory} onChange={(value) => setAnamnesis((current) => ({ ...current, dentalHistory: value }))} />
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">Hábitos</h3>
                <div className="mt-2">
                  <EditableField label="Tabagismo" value={anamnesis.smoking} onChange={(value) => setAnamnesis((current) => ({ ...current, smoking: value }))} />
                  <EditableField label="Consumo de álcool" value={anamnesis.alcoholUse} onChange={(value) => setAnamnesis((current) => ({ ...current, alcoholUse: value }))} />
                  <EditableField label="Higiene oral" value={anamnesis.oralHygiene} onChange={(value) => setAnamnesis((current) => ({ ...current, oralHygiene: value }))} />
                  <EditableField label="Hábitos parafuncionais" value={anamnesis.parafunctionalHabits} onChange={(value) => setAnamnesis((current) => ({ ...current, parafunctionalHabits: value }))} />
                  <EditableField label="Outros hábitos" value={anamnesis.otherHabits} onChange={(value) => setAnamnesis((current) => ({ ...current, otherHabits: value }))} />
                </div>
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="exames" className="mt-4">
          <FileList
            title="Exames"
            empty="Nenhum exame neste paciente."
            items={exams}
            actionLabel="Enviar exame"
            onAction={() => setExamOpen(true)}
            onOpen={(item) => setPreview({ title: item.name, body: item.body })}
          />
        </TabsContent>

        <TabsContent value="recibos" className="mt-4">
          <SectionCard title="Recibos">
            <ul className="space-y-2">
              {receipts.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block font-mono text-sm text-primary">{item.number}</span>
                    <span className="text-xs text-muted-foreground">
                      {item.at} · {moneyBrl.format(item.value)}
                    </span>
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="min-h-10 sm:min-h-8"
                    onClick={() =>
                      setPreview({
                        title: item.number,
                        body: `Recibo ${item.number} de ${item.patientName} no valor de ${moneyBrl.format(item.value)} em ${item.at}. Documento fictício da demonstração.`,
                      })
                    }
                  >
                    Abrir
                  </Button>
                </li>
              ))}
              {receipts.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum recibo neste paciente.</p>
              ) : null}
            </ul>
          </SectionCard>
        </TabsContent>
      </Tabs>

      <PatientFormDialog open={editOpen} onOpenChange={setEditOpen} patient={patient} />
      <NoteDialog open={noteOpen} onOpenChange={setNoteOpen} patientId={patient.id} />
      <ContactDialog
        open={contact !== null}
        onOpenChange={(open) => {
          if (!open) setContact(null);
        }}
        patient={patient}
        channel={contact ?? "whatsapp"}
      />
      <PreviewDialog
        open={preview !== null}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
        title={preview?.title ?? ""}
        body={preview?.body ?? ""}
      />
      <NamePromptDialog
        open={docOpen}
        onOpenChange={setDocOpen}
        title="Enviar documento"
        description="O arquivo fica só nesta demonstração."
        label="Nome do documento"
        placeholder="Termo de consentimento.pdf"
        onSubmit={(name) => store.addDocument(patient.id, name)}
      />
      <NamePromptDialog
        open={examOpen}
        onOpenChange={setExamOpen}
        title="Enviar exame"
        description="O exame abre como pré-visualização fictícia."
        label="Nome do exame"
        placeholder="Radiografia panorâmica"
        onSubmit={(name) => store.addExam(patient.id, name)}
      />
    </div>
  );
}

function PatientHeader({
  patient,
  onWhatsApp,
  onCall,
  onEdit,
}: {
  patient: DemoPatient;
  onWhatsApp: () => void;
  onCall: () => void;
  onEdit: () => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <Button asChild variant="outline" size="icon" className="mt-0.5 shrink-0" aria-label="Voltar para pacientes">
          <Link href="/demonstracao/pacientes">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <PatientAvatar name={patient.name} className="size-12" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[22px] font-semibold tracking-[-0.035em] text-foreground sm:text-[26px]">
              {patient.name}
            </h2>
            <PatientStatusBadge isActive={patient.status === "ACTIVE"} status={patient.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {GENDER_LABELS[patient.gender]} · {patient.birthDate} · CPF •••.•••.•••-••
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-10 border-success/40 text-success hover:bg-success/10 md:min-h-8"
          onClick={onWhatsApp}
        >
          <MessageCircle className="size-3.5" />
          WhatsApp
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-10 border-primary/40 text-primary hover:bg-primary/10 md:min-h-8"
          onClick={onCall}
        >
          <Phone className="size-3.5" />
          Ligar
        </Button>
        <Button type="button" variant="outline" size="sm" className="min-h-10 md:min-h-8" onClick={onEdit}>
          <Pencil className="size-3.5" />
          Editar
        </Button>
      </div>
    </div>
  );
}

function FileList({
  title,
  empty,
  items,
  actionLabel,
  onAction,
  onOpen,
}: {
  title: string;
  empty: string;
  items: DemoFileItem[];
  actionLabel: string;
  onAction: () => void;
  onOpen: (item: DemoFileItem) => void;
}) {
  return (
    <SectionCard
      title={title}
      action={
        <Button type="button" size="sm" className="min-h-10 sm:min-h-8" onClick={onAction}>
          {actionLabel}
        </Button>
      }
    >
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3">
              <span className="min-w-0">
                <span className="block truncate text-sm text-foreground">{item.name}</span>
                <span className="text-xs text-muted-foreground">{item.at}</span>
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="min-h-10 sm:min-h-8"
                onClick={() => onOpen(item)}
              >
                Abrir
              </Button>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
