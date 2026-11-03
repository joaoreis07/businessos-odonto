"use client";

import type { FeatureKey, PatientGender, Plan, Role } from "@prisma/client";
import { usePathname } from "next/navigation";
import type { DashboardAlert } from "@/modules/dashboard/dto/dashboard.dto";
import { cn } from "@/shared/lib/utils";
import { AppHeader } from "./app-header";
import { AppSidebar, useNivoraSidebarCollapsed } from "./app-sidebar";

export function isPatientChartPath(pathname: string) {
  return /^\/app\/patients\/[^/]+/.test(pathname);
}

export function AppFrame({
  children,
  role,
  flags,
  userInitials,
  userName,
  plan,
  companyName,
  isPlatformAdmin = false,
  alerts = [],
  userAvatarUrl = null,
  userGender = null,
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
  userAvatarUrl?: string | null;
  userGender?: PatientGender | null;
}) {
  const pathname = usePathname() ?? "";
  const chart = isPatientChartPath(pathname);
  const isHome = pathname === "/app";
  const isAgenda = pathname === "/app/agenda" || pathname.startsWith("/app/agenda/");
  const { collapsed, toggleCollapsed } = useNivoraSidebarCollapsed();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppSidebar
        role={role}
        flags={flags}
        userInitials={userInitials}
        userName={userName}
        companyName={companyName}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <div
        className={cn(
          "flex min-h-screen min-w-0 flex-col transition-[padding] duration-200 lg:pl-[var(--nivora-sidebar-current,var(--nivora-sidebar-width))]",
        )}
      >
        <AppHeader
          role={role}
          flags={flags}
          userInitials={userInitials}
          userName={userName}
          plan={plan}
          companyName={companyName}
          isPlatformAdmin={isPlatformAdmin}
          alerts={alerts}
          chart={chart}
          userAvatarUrl={userAvatarUrl}
          userGender={userGender}
          onToggleSidebar={toggleCollapsed}
        />
        <main
          className={
            isHome || isAgenda
              ? "w-full min-w-0 flex-1 overflow-hidden p-0"
              : chart
                ? "w-full min-w-0 flex-1 overflow-x-clip p-0"
                : "w-full min-w-0 flex-1 overflow-x-clip p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4 lg:px-6 lg:py-4 [scroll-padding-top:calc(var(--nivora-header-height)+0.75rem)]"
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}
