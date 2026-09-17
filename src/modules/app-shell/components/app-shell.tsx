import type { FeatureKey, Plan, Role } from "@prisma/client";
import type { DashboardAlert } from "@/modules/dashboard/dto/dashboard.dto";
import { AppHeader } from "./app-header";
import { AppSidebar } from "./app-sidebar";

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
    <div className="min-h-screen bg-background text-foreground">
      <AppSidebar
        role={role}
        flags={flags}
        userInitials={userInitials}
        userName={userName}
        plan={plan}
        isPlatformAdmin={isPlatformAdmin}
      />
      <div className="app-content min-w-0 lg:pl-60">
        <AppHeader
          role={role}
          flags={flags}
          userInitials={userInitials}
          userName={userName}
          plan={plan}
          companyName={companyName}
          isPlatformAdmin={isPlatformAdmin}
          alerts={alerts}
        />
        <main className="w-full min-w-0 overflow-x-clip p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4 lg:px-8 lg:py-5 [scroll-padding-top:calc(var(--app-header-height)+0.75rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}
