"use client";

import type { FeatureKey, PatientGender, Plan, Role } from "@prisma/client";
import { usePathname } from "next/navigation";
import type { DashboardAlert } from "@/modules/dashboard/dto/dashboard.dto";
import { AgendaAppHeader } from "./agenda-app-header";
import { AppHeader } from "./app-header";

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
  // Agenda: visual congelado (docs/DESIGN.md). Mantém o header anterior até decisão do dono (Q1).
  const Header = isAgenda ? AgendaAppHeader : AppHeader;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="app-content min-w-0">
        <Header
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
        />
        <main
          className={
            isHome || isAgenda
              ? "w-full min-w-0 overflow-hidden p-0"
              : chart
                ? "w-full min-w-0 overflow-x-clip px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-4 lg:px-5 [scroll-padding-top:calc(var(--app-header-height)+0.5rem)]"
                : "w-full min-w-0 overflow-x-clip p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4 lg:px-5 lg:py-3 [scroll-padding-top:calc(var(--app-header-height)+0.75rem)]"
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}
