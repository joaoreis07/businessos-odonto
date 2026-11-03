"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { FileText, Pencil, Plus, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { EmptyState } from "@/ui";
import { listBudgetsAction } from "@/modules/budgets/actions/budget.actions";
import type { BudgetDTO } from "@/modules/budgets/dto/budget.dto";
import { getClinicalRecordAction } from "@/modules/clinical-records/actions/clinical-record.actions";
import { isAnamnesisFilled } from "@/modules/clinical-records/utils/anamnesis-workflow";
import {
  createPatientNoteAction,
  listPatientNotesAction,
} from "../../actions/patient-note.actions";
import type { PatientNoteDTO } from "../../services/patient-note.service";
import type {
  PatientAppointmentHistoryDTO,
  PatientClientDTO,
} from "../../dto/patient.dto";
import {
  MARITAL_LABELS,
  formatCpf,
  formatPhone,
} from "../../utils/patient.utils";
import { chartPhoneLabel } from "../../utils/patient-chart";
import { PatientInfoDialog } from "../patient-info-dialog";
import {
  PatientChartCard,
  PatientInfoRow,
  PatientSegmented,
  PatientSummaryPanel,
} from "../patient-chart-ui";

const OPEN_BUDGET_STATUSES = new Set(["DRAFT", "SENT", "PARTIALLY_APPROVED"]);

function formatBirth(iso: string | null) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("pt-BR").format(new Date(iso));
}

function formatCreated(iso: string) {
  return new Intl.DateTimeFormat("pt-BR").format(new Date(iso));
}

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

type InfoSection = "cadastro" | "contato" | "complemento";

export function PatientOverviewTab({
  patient,
  appointments = [],
  canManage = false,
  onPatientUpdated,
}: {
  patient: PatientClientDTO;
  appointments?: PatientAppointmentHistoryDTO[];
  canViewFinance?: boolean;
  canViewDocuments?: boolean;
  canManage?: boolean;
  onPatientUpdated?: (patient: PatientClientDTO) => void;
}) {
  const router = useRouter();
  const [infoSection, setInfoSection] = useState<InfoSection>("cadastro");
  const [editOpen, setEditOpen] = useState(false);
  const [budgets, setBudgets] = useState<BudgetDTO[]>([]);
  const [hasAnamnesis, setHasAnamnesis] = useState<boolean | null>(null);
  const [notes, setNotes] = useState<PatientNoteDTO[]>([]);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteBody, setNoteBody] = useState("");
  const [notePending, startNote] = useTransition();

  const loadNotes = useCallback(async () => {
    const result = await listPatientNotesAction({ patientId: patient.id, includeArchived: false });
    if (result.success) setNotes(result.data.filter((n) => !n.archivedAt));
  }, [patient.id]);

  useEffect(() => {
    void listBudgetsAction({ patientId: patient.id }).then((result) => {
      if (result.success) setBudgets(result.data);
    });
    void getClinicalRecordAction({ patientId: patient.id }).then((result) => {
      if (result.success) setHasAnamnesis(isAnamnesisFilled(result.data.anamnesis));
      else setHasAnamnesis(false);
    });
    void loadNotes();
  }, [loadNotes, patient.id]);

  const nextAppointment = useMemo(() => {
    return appointments
      .filter((item) => new Date(item.startsAt).getTime() >= Date.now() && item.status !== "CANCELED")
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  }, [appointments]);

  const openBudgets = useMemo(
    () => budgets.filter((b) => OPEN_BUDGET_STATUSES.has(b.status)),
    [budgets],
  );

  function goTab(tab: string) {
    router.push(`/app/patients/${patient.id}?tab=${tab}`);
  }

  function saveNote() {
    const body = noteBody.trim();
    if (!body) {
      toast.error("Digite o texto da nota.");
      return;
    }
    startNote(async () => {
      const result = await createPatientNoteAction({
        patientId: patient.id,
        body,
        type: "CLINICAL",
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Nota adicionada");
      setNoteOpen(false);
      setNoteBody("");
      await loadNotes();
    });
  }

  const phoneDisplay = chartPhoneLabel(patient.whatsapp ?? patient.phone);

  return (
    <div className="mx-auto min-w-0 max-w-[1600px] space-y-4">
      <div className="grid min-w-0 gap-4 xl:grid-cols-3">
        <PatientChartCard
          title="Informações do paciente"
          icon={<User className="size-5" strokeWidth={2.25} />}
        >
          <PatientSegmented
            options={[
              { value: "cadastro", label: "Cadastro" },
              { value: "contato", label: "Contato" },
              { value: "complemento", label: "Complemento" },
            ]}
            value={infoSection}
            onChange={(v) => setInfoSection(v as InfoSection)}
          />
          <dl>
            {infoSection === "cadastro" ? (
              <>
                <PatientInfoRow
                  label="Data de Nascimento"
                  value={formatBirth(patient.birthDate)}
                  tag={patient.age != null ? `${patient.age} anos` : undefined}
                />
                <PatientInfoRow label="CPF" value={patient.cpf ? formatCpf(patient.cpf) : "—"} />
                <PatientInfoRow label="RG" value={patient.rg || "—"} />
                <PatientInfoRow label="Email" value={patient.email || "—"} />
                <PatientInfoRow label="Telefone" value={phoneDisplay} />
                <PatientInfoRow label="Como conheceu?" value="—" />
                <PatientInfoRow label="Plano" value={patient.insurance || "—"} />
                <PatientInfoRow label="Nº Plano" value={patient.insuranceNumber || "—"} />
                <PatientInfoRow label="Cadastrado em" value={formatCreated(patient.createdAt)} />
                <PatientInfoRow label="Observações" value={patient.observations || "—"} />
              </>
            ) : null}
            {infoSection === "contato" ? (
              <>
                <PatientInfoRow label="Telefone" value={patient.phone ? formatPhone(patient.phone) : "—"} />
                <PatientInfoRow
                  label="WhatsApp"
                  value={patient.whatsapp ? formatPhone(patient.whatsapp) : "—"}
                />
                <PatientInfoRow label="E-mail" value={patient.email || "—"} />
              </>
            ) : null}
            {infoSection === "complemento" ? (
              <>
                <PatientInfoRow
                  label="Estado civil"
                  value={
                    patient.maritalStatus ? MARITAL_LABELS[patient.maritalStatus] : "—"
                  }
                />
                <PatientInfoRow label="Profissão" value={patient.profession || "—"} />
                <PatientInfoRow label="Plano" value={patient.insurance || "—"} />
                <PatientInfoRow label="Nº Plano" value={patient.insuranceNumber || "—"} />
              </>
            ) : null}
          </dl>
          <Button
            type="button"
            variant="outline"
            className="mt-4 w-full gap-2 font-bold"
            onClick={() => setEditOpen(true)}
          >
            <Pencil className="size-4" aria-hidden />
            Editar
          </Button>
        </PatientChartCard>

        <div className="flex min-w-0 flex-col gap-4">
          <PatientSummaryPanel
            illustration="agenda"
            title="Próximo agendamento"
            emptyTitle="Sem próximo agendamento"
            description="Realize o agendamento de uma nova consulta para este paciente."
            actionLabel="Ver Todos"
            onAction={() => goTab("agenda")}
            filled={
              nextAppointment ? (
                <div className="space-y-2 text-sm">
                  <p className="font-bold text-foreground">
                    {nextAppointment.procedure || nextAppointment.title || "Consulta"}
                  </p>
                  <p className="text-muted-foreground">
                    {formatWhen(nextAppointment.startsAt)} · {nextAppointment.professionalName}
                  </p>
                  <button
                    type="button"
                    className="font-bold text-primary hover:underline"
                    onClick={() => goTab("agenda")}
                  >
                    Ver Todos
                  </button>
                </div>
              ) : undefined
            }
          />
          <PatientSummaryPanel
            illustration="dados"
            title="Alerta de retorno"
            emptyTitle="Sem alerta de retorno"
            description="Defina um alerta de retorno para lembrar o retorno do paciente."
            actionLabel="Novo alerta"
            onAction={() => goTab("agenda")}
            filled={
              patient.hasReturnAlert ? (
                <p className="text-sm text-muted-foreground">
                  Este paciente possui alerta de retorno ativo. Consulte a agenda para detalhes.
                </p>
              ) : undefined
            }
          />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <PatientSummaryPanel
            illustration="busca"
            title="Anamnese"
            emptyTitle="Sem anamnese"
            description="Preencha a anamnese para iniciar o atendimento do paciente."
            actionLabel="Preencher anamnese"
            onAction={() => goTab("anamnese")}
            filled={
              hasAnamnesis ? (
                <p className="text-sm text-muted-foreground">
                  Anamnese registrada. Abra a aba Anamnese para revisar ou atualizar.
                </p>
              ) : hasAnamnesis === null ? (
                <p className="text-sm text-muted-foreground">Carregando…</p>
              ) : undefined
            }
          />
          <PatientSummaryPanel
            illustration="dados"
            title="Orçamentos em aberto"
            emptyTitle="Sem orçamentos em aberto"
            description="Nenhum orçamento em aberto para acompanhar ou converter em proposta."
            actionLabel="Ver orçamentos"
            onAction={() => goTab("orcamentos")}
            filled={
              openBudgets.length > 0 ? (
                <ul className="space-y-2 text-sm">
                  {openBudgets.slice(0, 3).map((b) => (
                    <li key={b.id} className="flex justify-between gap-2">
                      <span className="truncate font-medium text-foreground">{b.title}</span>
                      <span className="shrink-0 text-muted-foreground">{b.status}</span>
                    </li>
                  ))}
                  <button
                    type="button"
                    className="font-bold text-primary hover:underline"
                    onClick={() => goTab("orcamentos")}
                  >
                    Ver orçamentos
                  </button>
                </ul>
              ) : undefined
            }
          />
        </div>
      </div>

      <PatientChartCard
        title="Notas Gerais"
        icon={<FileText className="size-5" strokeWidth={2.25} />}
        action={
          canManage ? (
            <Button type="button" size="sm" className="gap-1.5 font-bold" onClick={() => setNoteOpen(true)}>
              <Plus className="size-4" aria-hidden />
              Adicionar nota
            </Button>
          ) : null
        }
      >
        {notes.length === 0 ? (
          <EmptyState
            illustration="dados"
            title="Sem notas gerais"
            description="Registre aqui observações importantes sobre o paciente para manter todas as informações organizadas em um só lugar."
            action={
              canManage ? (
                <Button type="button" variant="outline" onClick={() => setNoteOpen(true)}>
                  Adicionar nota
                </Button>
              ) : undefined
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {notes.map((note) => (
              <li key={note.id} className="py-3">
                <p className="text-xs text-muted-foreground">{formatWhen(note.createdAt)}</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">{note.body}</p>
              </li>
            ))}
          </ul>
        )}
      </PatientChartCard>

      <PatientInfoDialog
        patient={patient}
        open={editOpen}
        onOpenChange={setEditOpen}
        canManage={canManage}
        onSaved={(next) => onPatientUpdated?.(next)}
      />

      <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adicionar nota</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="overview-note">Observação</Label>
            <Textarea
              id="overview-note"
              value={noteBody}
              rows={5}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Digite a observação…"
            />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setNoteOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" disabled={notePending} onClick={saveNote}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
