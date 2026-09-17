import { hasPermission } from "@/shared/lib/rbac";
import { requirePermission } from "@/shared/lib/session";
import { getFeatureFlags } from "@/shared/services/feature-flags.service";
import { DashboardOverview } from "@/modules/dashboard/components/dashboard-overview";
import { getDashboardOverview } from "@/modules/dashboard/services/dashboard.service";
import { getOnboardingSnapshot } from "@/modules/onboarding/services/onboarding.service";

export default async function AppHomePage() {
  const user = await requirePermission("dashboard:view");
  const flags = await getFeatureFlags(user.companyId);
  const [data, onboarding] = await Promise.all([
    getDashboardOverview(user.companyId, {
      patients: flags.patients && hasPermission(user.role, "patients:view"),
      agenda: flags.agenda && hasPermission(user.role, "agenda:view"),
      budgets: flags.budgets && hasPermission(user.role, "budgets:view"),
      finance: flags.finance && hasPermission(user.role, "finance:view"),
    }),
    getOnboardingSnapshot(user.companyId),
  ]);

  return (
    <DashboardOverview
      userName={user.name}
      data={data}
      onboarding={onboarding}
      canManageAgenda={hasPermission(user.role, "agenda:manage")}
      canManagePatients={hasPermission(user.role, "patients:manage")}
      canViewSettings={hasPermission(user.role, "settings:view")}
      canViewAgenda={hasPermission(user.role, "agenda:view")}
      canViewPatients={hasPermission(user.role, "patients:view")}
    />
  );
}
