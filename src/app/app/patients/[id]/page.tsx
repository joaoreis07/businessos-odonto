import { Suspense } from "react";
import { PatientRecord } from "@/modules/patients/components/patient-record";
import { PATIENT_CHART_COPY } from "@/modules/patients/utils/patient-chart";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { hasPermission } from "@/shared/lib/rbac";
import { requireSession } from "@/shared/lib/session";

export default async function PatientRecordPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireSession();
  if (!hasPermission(user.role, "patients:view")) {
    return <p className="p-6 text-sm text-muted-foreground">{PATIENT_CHART_COPY.forbidden}</p>;
  }
  const { id } = await params;

  return (
    <Suspense fallback={<PageSkeleton />}>
      <PatientRecord
        patientId={id}
        canManage={hasPermission(user.role, "patients:manage")}
        canDelete={hasPermission(user.role, "patients:delete")}
        canViewClinical={hasPermission(user.role, "clinical_records:view")}
        canManageClinical={hasPermission(user.role, "clinical_records:manage")}
        canViewTreatmentPlans={hasPermission(user.role, "treatment_plans:view")}
        canManageOdontogram={hasPermission(user.role, "odontogram:manage")}
        canApprove={hasPermission(user.role, "budgets:approve")}
        canManageFinance={hasPermission(user.role, "finance:manage")}
        canViewFinance={hasPermission(user.role, "finance:view")}
        canReceiveFinance={hasPermission(user.role, "finance:receive")}
        canManageAnamnesis={hasPermission(user.role, "anamnesis:manage")}
        canViewDocuments={hasPermission(user.role, "documents:view")}
        canManageDocuments={hasPermission(user.role, "documents:manage")}
      />
    </Suspense>
  );
}
