"use client";

import type { FeatureKey } from "@prisma/client";
import { usePathname } from "next/navigation";
import { AppHeader } from "@/modules/app-shell/components/app-header";
import { AppSidebar, useNivoraSidebarCollapsed } from "@/modules/app-shell/components/app-sidebar";
import type { AppNavItem } from "@/modules/app-shell/nav";
import { cn } from "@/shared/lib/utils";
import { DEMO_ALERTS, DEMO_CLINIC } from "../data";
import { DEMO_NAV_ITEMS } from "../nav";
import { useDemoStore } from "../store";

const DEMO_SIDEBAR_NAV: AppNavItem[] = DEMO_NAV_ITEMS.map((item) => ({
  ...item,
  permission: "dashboard:view",
}));

const DEMO_FLAGS = {
  agenda: true,
  patients: true,
  odontogram: true,
  treatments: true,
  finance: true,
  budgets: true,
  documents: true,
  clinical_records: true,
  reports: true,
  inventory: true,
  admin: true,
} satisfies Record<FeatureKey, boolean>;

/** Shell Nivora na demonstração (mesma estrutura de `/app/*`, sem autenticação). */
export function DemoAppFrame({
  children,
  onProfileClick,
}: {
  children: React.ReactNode;
  onProfileClick: () => void;
}) {
  const pathname = usePathname() ?? "";
  const { userName, userInitials } = useDemoStore();
  const { collapsed, toggleCollapsed } = useNivoraSidebarCollapsed();
  const isHome = pathname === "/demonstracao";
  const isAgenda = pathname === "/demonstracao/agenda" || pathname.startsWith("/demonstracao/agenda/");
  const isPatientChart = /^\/demonstracao\/pacientes\/[^/]+/.test(pathname);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppSidebar
        role="ADMIN"
        flags={DEMO_FLAGS}
        userInitials={userInitials}
        userName={userName}
        companyName={DEMO_CLINIC.name}
        companySubtitle={DEMO_CLINIC.city}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
        mode="demo"
        onProfileClick={onProfileClick}
        navItemsOverride={DEMO_SIDEBAR_NAV}
      />
      <div
        className={cn(
          "flex min-h-screen min-w-0 flex-col transition-[padding] duration-200 lg:pl-[var(--nivora-sidebar-current,var(--nivora-sidebar-width))]",
        )}
      >
        <AppHeader
          role="ADMIN"
          flags={DEMO_FLAGS}
          userInitials={userInitials}
          userName={userName}
          plan="PROFESSIONAL"
          companyName={DEMO_CLINIC.name}
          companySubtitle={DEMO_CLINIC.city}
          alerts={DEMO_ALERTS}
          chart={isPatientChart}
          userAvatarUrl={DEMO_CLINIC.userImageSrc}
          demoMode
          onProfileClick={onProfileClick}
          onToggleSidebar={toggleCollapsed}
          navItemsOverride={DEMO_SIDEBAR_NAV}
        />
        <main
          id="demo-conteudo"
          className={cn(
            "w-full min-w-0 flex-1 overflow-x-clip",
            isHome || isAgenda || isPatientChart
              ? "overflow-hidden p-0"
              : "p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4 lg:px-6 lg:py-4",
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
