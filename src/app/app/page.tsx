import { hasPermission } from "@/shared/lib/rbac";
import { requirePermission } from "@/shared/lib/session";
import { getFeatureFlags } from "@/shared/services/feature-flags.service";
import { DashboardOverview } from "@/modules/dashboard/components/dashboard-overview";

export default async function AppHomePage() {
  const user = await requirePermission("dashboard:view");
  const flags = await getFeatureFlags(user.companyId);
  return (
    <DashboardOverview
      userName={user.name}
      canViewAgenda={flags.agenda && hasPermission(user.role, "agenda:view")}
      canViewPatients={flags.patients && hasPermission(user.role, "patients:view")}
      canViewFinance={flags.finance && hasPermission(user.role, "finance:view")}
    />
  );
}
