import type { FeatureKey, Plan, Role } from "@prisma/client";
import type { DashboardAlert } from "@/modules/dashboard/dto/dashboard.dto";
import { AppFrame } from "./app-frame";

export function AppShell({
  children,
  role,
  flags,
  userInitials,
  userName,
  plan,
  companyName,
  isPlatformAdmin = false,
  alerts = [],
}: {
  children: React.ReactNode;
  role: Role;
  flags: Record<FeatureKey, boolean>;
  userInitials: string;
  userName: string | null;
  plan: Plan;
  companyName: string;
  isPlatformAdmin?: boolean;
  alerts?: DashboardAlert[];
}) {
  return (
    <AppFrame
      role={role}
      flags={flags}
      userInitials={userInitials}
      userName={userName}
      plan={plan}
      companyName={companyName}
      isPlatformAdmin={isPlatformAdmin}
      alerts={alerts}
    >
      {children}
    </AppFrame>
  );
}
