import { IntelligenceView } from "@/modules/intelligence/components/intelligence-view";
import { hasPermission } from "@/shared/lib/rbac";
import { requirePermission } from "@/shared/lib/session";

export default async function IntelligencePage() {
  const user = await requirePermission("dashboard:view");
  const canManagePatients = hasPermission(user.role, "patients:manage");
  const canManageAgenda = hasPermission(user.role, "agenda:manage");
  return (
    <IntelligenceView canManagePatients={canManagePatients} canManageAgenda={canManageAgenda} />
  );
}