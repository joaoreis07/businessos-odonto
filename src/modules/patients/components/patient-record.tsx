"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  FileText,
  Folder,
  History,
  Images,
  LayoutDashboard,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Phone,
  Receipt,
  Smile,
  Stethoscope,
  StickyNote,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import type { PatientAppointmentHistoryDTO, PatientClientDTO } from "../dto/patient.dto";
import {
  deletePatientAction,
  getPatientAction,
  listPatientAppointmentHistoryAction,
} from "../actions/patient.actions";
import { formatCpf, formatPhone } from "../utils/patient.utils";
import { PatientAvatar } from "./patient-avatar";
import { PatientStatusBadge } from "./patient-status-badge";
import { PatientFormDialog } from "./patient-form-dialog";
import { PatientAppointmentsTab } from "./patient-tabs/appointments";
import { PatientAnamnesisTab } from "./patient-tabs/anamnesis";
import { PatientBudgetsTab } from "./patient-tabs/budgets";
import { PatientDocumentsTab } from "./patient-tabs/documents";
import { PatientExamsTab } from "./patient-tabs/exams";
import { PatientFinancialTab } from "./patient-tabs/financial";
import { PatientHistoryTab } from "./patient-tabs/history";
import { PatientNotesTab } from "./patient-tabs/notes";
import { PatientOdontogramTab } from "./patient-tabs/odontogram-placeholder";
import { PatientOverviewTab } from "./patient-tabs/overview";
import { PatientReceiptsTab } from "./patient-tabs/receipts";
import { PatientTreatmentPlanTab } from "./patient-tabs/treatment-plan";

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

const TAB_ALIASES: Record<string, TabValue> = {
  cadastro: "resumo",
  resumo: "resumo",
  agenda: "agenda",
  tratamento: "tratamentos",
  tratamentos: "tratamentos",
  odontograma: "odontograma",
  anamnese: "anamnese",
  orcamentos: "orcamentos",
  financeiro: "financeiro",
  recibos: "recibos",
  documentos: "documentos",
  fotos: "documentos",
  exames: "exames",
  anotacoes: "anotacoes",
  historico: "historico",
};

function resolveTab(raw: string | null): TabValue {
  if (!raw) return "resumo";
  return TAB_ALIASES[raw] ?? "resumo";
}

function whatsappHref(phone: string | null) {
  const digits = (phone ?? "").replace(/\D/g, "");
  return digits ? `https://wa.me/55${digits}` : null;
}

function telHref(phone: string | null) {
  const digits = (phone ?? "").replace(/\D/g, "");
  return digits ? `tel:+55${digits}` : null;
}

export function PatientRecord({
  patientId,
  canManage,
  canManageOdontogram,
  canApprove = false,
  canManageFinance = false,
  canViewFinance = false,
  canReceiveFinance = false,
  canManageAnamnesis = false,
  canViewDocuments = false,
  canManageDocuments = false,
}: {
  patientId: string;
  canManage: boolean;
  canManageClinical: boolean;
  canManageOdontogram: boolean;
  canApprove?: boolean;
  canManageFinance?: boolean;
  canViewFinance?: boolean;
  canReceiveFinance?: boolean;
  canManageAnamnesis?: boolean;
  canViewDocuments?: boolean;
  canManageDocuments?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [patient, setPatient] = useState<PatientClientDTO | null>(null);
  const [appointments, setAppointments] = useState<PatientAppointmentHistoryDTO[]>([]);
  const [tab, setTab] = useState<TabValue>(() => resolveTab(searchParams.get("tab")));
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, startDelete] = useTransition();

  useEffect(() => {
    setTab(resolveTab(searchParams.get("tab")));
  }, [searchParams]);

  useEffect(() => {
    void getPatientAction(patientId).then((result) => {
      if (!result.success) {
        toast.error(result.error);
        router.push("/app/patients");
        return;
      }
      setPatient(result.data);
    });
    void listPatientAppointmentHistoryAction(patientId).then((result) => {
      if (result.success) setAppointments(result.data);
    });
  }, [patientId, router]);

  function handleTabChange(value: string) {
    const next = resolveTab(value);
    setTab(next);
    router.replace(`/app/patients/${patientId}?tab=${next}`, { scroll: false });
  }

  if (!patient) return <PageSkeleton />;

  const wa = whatsappHref(patient.whatsapp ?? patient.phone);
  const call = telHref(patient.phone);
  const currentPatientId = patient.id;
  function handleDelete() {
    startDelete(async () => {
      const result = await deletePatientAction({ id: currentPatientId });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Paciente removido");
      router.push("/app/patients");
    });
  }

  return (
    <div className="min-w-0">
      <header className="flex min-w-0 flex-col gap-2 pb-2 sm:flex-row sm:items-center sm:gap-3">
        <PatientAvatar
          name={patient.fullName}
          photoUrl={patient.photoUrl}
          className="size-16 shrink-0 sm:size-20 xl:size-24"
        />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <h1 className="scroll-mt-[calc(var(--app-header-height)+0.75rem)] min-w-0 truncate text-base font-semibold tracking-[-0.03em] text-foreground sm:text-lg">
              {patient.fullName}
            </h1>
            <PatientStatusBadge isActive={patient.isActive} status={patient.status} />
          </div>
          <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
            {patient.phone ? formatPhone(patient.phone) : "Sem telefone"}
            {patient.age != null ? ` · ${patient.age} anos` : ""}
            {patient.cpf ? ` · ${formatCpf(patient.cpf)}` : ""}
          </p>
        </div>

        <div className="flex w-full min-w-0 flex-wrap items-center gap-1.5 sm:w-auto sm:justify-end">
            {wa ? (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="min-h-10 border-success/40 text-success hover:bg-success/10 md:min-h-8"
              >
                <a href={wa} target="_blank" rel="noreferrer">
                  <MessageCircle className="size-3.5" />
                  WhatsApp
                </a>
              </Button>
            ) : null}
            {call ? (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="min-h-10 border-primary/40 text-primary hover:bg-primary/10 md:min-h-8"
              >
                <a href={call}>
                  <Phone className="size-3.5" />
                  Ligar
                </a>
              </Button>
            ) : null}
            {canManage ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10 md:min-h-8"
                onClick={() => setFormOpen(true)}
              >
                <Pencil className="size-3.5" />
                Editar
              </Button>
            ) : null}
            {canManage ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="size-10 md:size-8" aria-label="Mais ações">
                    <MoreHorizontal className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    className="min-h-10 text-destructive focus:text-destructive"
                    onSelect={() => setDeleteOpen(true)}
                  >
                    <Trash2 className="size-3.5" />
                    Excluir paciente
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
        </div>
      </header>

      <Tabs value={tab} onValueChange={handleTabChange} className="min-w-0 gap-0">
        <div className="min-w-0 overflow-x-auto overscroll-x-contain border-b border-border [scrollbar-width:thin]">
          <TabsList className="inline-flex h-11 w-max min-w-full snap-x snap-mandatory justify-start gap-0 rounded-none border-0 bg-transparent p-0">
            {TABS.map(({ value, label }) => (
              <TabsTrigger key={value} value={value} className={TAB_TRIGGER}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <div className="min-w-0 pt-3">
          <TabsContent value="resumo">
            <PatientOverviewTab
              patient={patient}
              appointments={appointments}
              canViewFinance={canViewFinance}
              canViewDocuments={canViewDocuments}
            />
          </TabsContent>
          <TabsContent value="agenda">
            <PatientAppointmentsTab patient={patient} appointments={appointments} canManage={canManage} />
          </TabsContent>
          <TabsContent value="tratamentos">
            <PatientTreatmentPlanTab patient={patient} canManage={canManage} />
          </TabsContent>
          <TabsContent value="orcamentos">
            <PatientBudgetsTab
              patient={patient}
              canManage={canManage}
              canApprove={canApprove}
              canManageFinance={canManageFinance}
            />
          </TabsContent>
          <TabsContent value="financeiro">
            <PatientFinancialTab
              patient={patient}
              canView={canViewFinance}
              canReceive={canReceiveFinance}
            />
          </TabsContent>
          <TabsContent value="documentos">
            {canViewDocuments ? (
              <PatientDocumentsTab patient={patient} canManage={canManageDocuments} />
            ) : (
              <p className="text-sm text-muted-foreground">Sem permissão para documentos.</p>
            )}
          </TabsContent>
          <TabsContent value="anotacoes">
            <PatientNotesTab patient={patient} canManage={canManage} />
          </TabsContent>
          <TabsContent value="historico">
            <PatientHistoryTab patient={patient} />
          </TabsContent>
          <TabsContent value="odontograma">
            <div className="min-w-0">
              <PatientOdontogramTab patient={patient} canManage={canManageOdontogram} />
            </div>
          </TabsContent>
          <TabsContent value="anamnese">
            <PatientAnamnesisTab patient={patient} canManage={canManageAnamnesis} />
          </TabsContent>
          <TabsContent value="exames">
            {canViewDocuments ? (
              <PatientExamsTab patient={patient} canManage={canManageDocuments} />
            ) : (
              <p className="text-sm text-muted-foreground">Sem permissão para exames.</p>
            )}
          </TabsContent>
          <TabsContent value="recibos">
            <PatientReceiptsTab
              patient={patient}
              canView={canViewFinance}
              highlightPaymentId={searchParams.get("paymentId")}
            />
          </TabsContent>
        </div>
      </Tabs>

      <PatientFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        patient={patient}
        onSaved={(updated) => setPatient(updated)}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir paciente?</AlertDialogTitle>
            <AlertDialogDescription>
              {patient.fullName} será removido da listagem. O histórico será preservado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              <Trash2 className="mr-1 size-3.5" />
              {deleting ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
