"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Tabs, TabsContent } from "@/shared/components/ui/tabs";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { EmptyState } from "@/ui";
import type { PatientAppointmentHistoryDTO, PatientClientDTO } from "../dto/patient.dto";
import { toast } from "sonner";
import {
  deletePatientAction,
  getPatientAction,
  listPatientAppointmentHistoryAction,
  updatePatientAction,
} from "../actions/patient.actions";
import {
  PATIENT_CHART_COPY,
  resolveChartTab,
  type PatientChartTab,
} from "../utils/patient-chart";
import { PatientChartHeader } from "./patient-chart-header";
import { PatientChartTabBar } from "./patient-chart-tabs";
import { PatientAppointmentsTab } from "./patient-tabs/appointments";
import { PatientAnamnesisTab } from "./patient-tabs/anamnesis";
import { PatientBudgetsTab } from "./patient-tabs/budgets";
import { PatientDocumentsTab } from "./patient-tabs/documents";
import { PatientExamsTab } from "./patient-tabs/exams";
import { PatientFinancialTab } from "./patient-tabs/financial";
import { PatientOdontogramTab } from "./patient-tabs/odontogram-placeholder";
import { PatientOverviewTab } from "./patient-tabs/overview";
import { PatientReceiptsTab } from "./patient-tabs/receipts";
import { PatientTreatmentPlanTab } from "./patient-tabs/treatment-plan";
import { PatientPhotosTab } from "./patient-tabs/photos";
import { PatientSpecialtyFormsTab } from "./patient-tabs/specialty-forms";

function ChartSkeleton() {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-5 pb-2">
        <Skeleton className="size-[130px] shrink-0 rounded-full" />
        <div className="space-y-3">
          <Skeleton className="h-8 w-80" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      </div>
      <Skeleton className="mt-2 h-[52px] w-full" />
    </div>
  );
}

export function PatientRecord({
  patientId,
  canManage,
  canDelete = false,
  canManageOdontogram,
  canViewClinical = false,
  canManageClinical = false,
  canViewTreatmentPlans = false,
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
  canDelete?: boolean;
  canViewClinical?: boolean;
  canManageClinical?: boolean;
  canViewTreatmentPlans?: boolean;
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
  const [tab, setTab] = useState<PatientChartTab>(() => resolveChartTab(searchParams.get("tab")));
  const [phase, setPhase] = useState<"loading" | "ready" | "missing" | "error">("loading");

  const load = useCallback(() => {
    setPhase("loading");
    void getPatientAction(patientId).then((result) => {
      if (!result.success) {
        setPatient(null);
        setPhase(result.error === "Paciente não encontrado" ? "missing" : "error");
        return;
      }
      setPatient(result.data);
      setPhase("ready");
    });
    void listPatientAppointmentHistoryAction(patientId).then((result) => {
      if (result.success) setAppointments(result.data);
    });
  }, [patientId]);

  useEffect(() => {
    setTab(resolveChartTab(searchParams.get("tab")));
  }, [searchParams]);

  useEffect(() => {
    load();
  }, [load]);

  function handleTabChange(value: string) {
    const next = resolveChartTab(value);
    setTab(next);
    router.replace(`/app/patients/${patientId}?tab=${next}`, { scroll: false });
  }

  if (phase === "loading") return <ChartSkeleton />;
  if (phase === "missing") {
    return <EmptyState illustration="dados" title={PATIENT_CHART_COPY.notFound} />;
  }
  if (phase === "error" || !patient) {
    return (
      <EmptyState
        illustration="dados"
        title="Não foi possível carregar a ficha."
        action={<Button type="button" onClick={load}>{PATIENT_CHART_COPY.retry}</Button>}
      />
    );
  }

  const chart = patient;

  async function handleDelete(confirmName: string) {
    const result = await deletePatientAction({ id: chart.id, confirmName });
    if (!result.success) {
      toast.error(result.error);
      return false;
    }
    toast.success(result.message ?? "Paciente removido");
    router.push("/app/patients");
    return true;
  }

  async function handleToggleActive() {
    const result = await updatePatientAction({ id: chart.id, isActive: !chart.isActive });
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(chart.isActive ? "Paciente inativado" : "Paciente reativado");
    load();
  }

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-[#F6F6F4]">
      <div className="bg-white pl-5 pr-5 pt-4 sm:pl-8 sm:pr-[73px]">
        <PatientChartHeader
          name={chart.fullName}
          phone={chart.whatsapp ?? chart.phone}
          photoUrl={chart.photoUrl}
          isActive={chart.isActive}
          status={chart.status}
          canDelete={canDelete}
          canManage={canManage}
          onDelete={handleDelete}
          onToggleActive={handleToggleActive}
        />
      </div>

      <Tabs value={tab} onValueChange={handleTabChange} className="min-w-0 gap-0">
        <div className="bg-white">
          <PatientChartTabBar />
        </div>
        <div className="min-w-0 bg-[#F6F6F4] px-5 py-4 sm:px-8">
          <TabsContent value="resumo">
            <PatientOverviewTab
              patient={patient}
              appointments={appointments}
              canViewFinance={canViewFinance}
              canViewDocuments={canViewDocuments}
              canManage={canManage}
              onPatientUpdated={setPatient}
            />
          </TabsContent>
          <TabsContent value="agenda">
            <PatientAppointmentsTab patient={patient} appointments={appointments} canManage={canManage} />
          </TabsContent>
          <TabsContent value="tratamentos">
            <PatientTreatmentPlanTab
              patient={patient}
              canViewTreatmentPlans={canViewTreatmentPlans}
              canViewClinical={canViewClinical}
              canManageClinical={canManageClinical}
            />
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
              canManage={canManageFinance}
            />
          </TabsContent>
          <TabsContent value="documentos">
            {canViewDocuments ? (
              <PatientDocumentsTab patient={patient} canManage={canManageDocuments} />
            ) : (
              <p className="text-sm text-muted-foreground">Sem permissão para documentos.</p>
            )}
          </TabsContent>
          <TabsContent value="fotos">
            {canViewDocuments ? (
              <PatientPhotosTab patient={patient} canManage={canManageDocuments} />
            ) : (
              <p className="text-sm text-muted-foreground">Sem permissão para fotos.</p>
            )}
          </TabsContent>
          <TabsContent value="especialidades">
            <PatientSpecialtyFormsTab patient={patient} canManage={canManage} />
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
    </div>
  );
}
