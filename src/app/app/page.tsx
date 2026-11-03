import { NivoraDashboardView } from "@/modules/dashboard/components/nivora-dashboard-view";
import {
  buildDashboardAccess,
  getOperationalDashboard,
} from "@/modules/dashboard/services/dashboard.service";
import { requirePermission } from "@/shared/lib/session";
import { getFeatureFlags } from "@/shared/services/feature-flags.service";
import { prisma } from "@/shared/lib/prisma";

export default async function AppHomePage() {
  const user = await requirePermission("dashboard:view");
  const flags = await getFeatureFlags(user.companyId);
  const access = buildDashboardAccess(user.role, {
    agenda: Boolean(flags.agenda),
    patients: Boolean(flags.patients),
    finance: Boolean(flags.finance),
  });
  const company = await prisma.company.findFirst({
    where: { id: user.companyId, deletedAt: null },
    select: { name: true },
  });
  const initialData = await getOperationalDashboard(user.companyId, access, {
    clinicName: company?.name ?? "Clínica",
    userDisplayName: user.name,
    role: user.role,
    flags: {
      agenda: Boolean(flags.agenda),
      patients: Boolean(flags.patients),
      finance: Boolean(flags.finance),
    },
  });

  return <NivoraDashboardView initialData={initialData} />;
}
