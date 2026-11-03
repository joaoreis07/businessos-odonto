"use client";

import type { FeatureKey, PatientGender, Plan, Role } from "@prisma/client";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Menu } from "lucide-react";
import { logoutAction } from "@/modules/auth/actions/auth.actions";
import type { DashboardAlert } from "@/modules/dashboard/dto/dashboard.dto";
import { ROLE_LABELS } from "../labels";
import type { AppNavItem } from "../nav";
import { MobileNav } from "./app-sidebar";
import { CommandPalette } from "./command-palette";
import { NivoraAccountMenuTrigger, NivoraAppHeader } from "./nivora-app-header";

/** Header Nivora (superfície clara) — rotas autenticadas exceto `/app/agenda` (header congelado). */
export function AppHeader({
  role,
  flags,
  userInitials,
  userName,
  plan,
  companyName,
  isPlatformAdmin = false,
  alerts = [],
  chart = false,
  userAvatarUrl = null,
  userGender = null,
  demoMode = false,
  onProfileClick,
  navItemsOverride,
  companySubtitle,
  onToggleSidebar,
}: {
  role: Role;
  flags: Record<FeatureKey, boolean>;
  userInitials: string;
  userName: string | null;
  plan: Plan;
  companyName: string;
  isPlatformAdmin?: boolean;
  alerts?: DashboardAlert[];
  chart?: boolean;
  userAvatarUrl?: string | null;
  userGender?: PatientGender | null;
  demoMode?: boolean;
  onProfileClick?: () => void;
  navItemsOverride?: AppNavItem[];
  companySubtitle?: string;
  onToggleSidebar?: () => void;
}) {
  const displayName = userName ?? "Usuário";

  void plan;
  void isPlatformAdmin;

  function openSearch() {
    window.dispatchEvent(new Event("businessos:open-command-palette"));
  }

  const accountMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <NivoraAccountMenuTrigger
          userName={displayName}
          userRole={ROLE_LABELS[role]}
          userInitials={userInitials}
          userAvatarUrl={userAvatarUrl}
          userGender={userGender}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(13rem,calc(100vw-1.5rem))]">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-medium">{displayName}</p>
          <p className="text-xs text-muted-foreground">{ROLE_LABELS[role]}</p>
          <p className="mt-1 truncate text-xs text-muted-foreground md:hidden">{companyName}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {demoMode && onProfileClick ? (
          <DropdownMenuItem className="min-h-10" onSelect={onProfileClick}>
            Perfil
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem asChild className="min-h-10">
            <Link href="/app/profile">Perfil</Link>
          </DropdownMenuItem>
        )}
        {demoMode ? (
          <DropdownMenuItem asChild className="min-h-10">
            <Link href="/">Sair</Link>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            className="min-h-10"
            onSelect={() => {
              void logoutAction();
            }}
          >
            Sair
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <>
      <NivoraAppHeader
        desktopMenuButton={onToggleSidebar ? (
          <button type="button" onClick={onToggleSidebar} className="hidden size-10 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:grid" aria-label="Recolher ou expandir menu lateral">
            <Menu className="size-5" />
          </button>
        ) : null}
        menuButton={
          <MobileNav
            role={role}
            flags={flags}
            userInitials={userInitials}
            userName={userName}
            plan={plan}
            companyName={companyName}
            companySubtitle={companySubtitle}
            isPlatformAdmin={isPlatformAdmin}
            mode={demoMode ? "demo" : "app"}
            onProfileClick={onProfileClick}
            navItemsOverride={navItemsOverride}
          />
        }
        backLink={chart ? { href: "/app/patients", label: "Voltar para Pacientes" } : undefined}
        companyName={companyName}
        onSearchClick={openSearch}
        alertCount={alerts.length}
        alertMenu={
          <>
            <DropdownMenuLabel>Alertas</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {alerts.length === 0 ? (
              <p className="px-2 py-3 text-sm text-muted-foreground">Nenhum alerta no momento.</p>
            ) : (
              alerts.map((alert) => (
                <DropdownMenuItem key={alert.id} asChild className="min-h-10">
                  <Link href={alert.href} className="flex flex-col items-start gap-0.5 py-1.5">
                    <span className="text-sm font-medium">{alert.title}</span>
                    <span className="text-xs text-muted-foreground">{alert.description}</span>
                  </Link>
                </DropdownMenuItem>
              ))
            )}
          </>
        }
        accountMenu={accountMenu}
      />
      {demoMode ? null : <CommandPalette role={role} flags={flags} />}
    </>
  );
}
