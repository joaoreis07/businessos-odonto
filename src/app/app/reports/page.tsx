import { NivoraReportsView } from "@/modules/reports/components/nivora-reports-view";
import { requirePermission } from "@/shared/lib/session";

export default async function ReportsPage() {
  await requirePermission("reports:view");
  return <NivoraReportsView />;
}
