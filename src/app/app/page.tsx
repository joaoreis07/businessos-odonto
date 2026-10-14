import { HomeBody } from "@/modules/home/home-body";
import { APP_HOME_SHORTCUTS, visibleHomeShortcuts } from "@/modules/home/home-shortcuts";
import { hasPermission } from "@/shared/lib/rbac";
import { requirePermission } from "@/shared/lib/session";
import { getFeatureFlags } from "@/shared/services/feature-flags.service";

export default async function AppHomePage() {
  const user = await requirePermission("dashboard:view");
  const flags = await getFeatureFlags(user.companyId);
  const shortcuts = visibleHomeShortcuts(APP_HOME_SHORTCUTS, {
    agenda: Boolean(flags.agenda) && hasPermission(user.role, "agenda:view"),
    patients: Boolean(flags.patients) && hasPermission(user.role, "patients:view"),
    finance: Boolean(flags.finance) && hasPermission(user.role, "finance:view"),
  });

  return <HomeBody userName={user.name} shortcuts={shortcuts} />;
}
