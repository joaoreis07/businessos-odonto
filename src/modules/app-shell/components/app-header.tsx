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
import { ReferenceAccountButton, ReferenceAppHeader } from "@/shared/components/reference-app-header";
import { logoutAction } from "@/modules/auth/actions/auth.actions";
import type { DashboardAlert } from "@/modules/dashboard/dto/dashboard.dto";
import { ROLE_LABELS } from "../labels";
import { MobileNav } from "./app-sidebar";
import { CommandPalette } from "./command-palette";

/** Header do produto autenticado (cromo laranja/chumbo da referência). A agenda usa `AgendaAppHeader`. */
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
}) {
  const displayName = userName ?? "Usuário";

  function openSearch() {
    window.dispatchEvent(new Event("businessos:open-command-palette"));
  }

  const accountMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ReferenceAccountButton userName={displayName} userRole={ROLE_LABELS[role]} userInitials={userInitials} userImageSrc={userAvatarUrl ?? undefined} userGender={userGender} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(13rem,calc(100vw-1.5rem))]">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-medium">{displayName}</p>
          <p className="text-xs text-muted-foreground">{ROLE_LABELS[role]}</p>
          <p className="mt-1 truncate text-xs text-muted-foreground md:hidden">{companyName}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="min-h-10">
          <Link href="/app/profile">Perfil</Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="min-h-10"
          onSelect={() => {
            void logoutAction();
          }}
        >
          Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <>
      <ReferenceAppHeader
        menuButton={
          <MobileNav
            role={role}
            flags={flags}
            userInitials={userInitials}
            userName={userName}
            plan={plan}
            companyName={companyName}
            isPlatformAdmin={isPlatformAdmin}
          />
        }
        backLink={chart ? { href: "/app/patients", label: "Voltar para Pacientes" } : undefined}
        userName={displayName}
        userRole={ROLE_LABELS[role]}
        userInitials={userInitials}
        onSearchClick={openSearch}
        alertCount={alerts.length}
        alertItems={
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
      <CommandPalette role={role} flags={flags} />
    </>
  );
}
