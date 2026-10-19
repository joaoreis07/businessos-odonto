"use client";

import type { FeatureKey, PatientGender, Plan, Role } from "@prisma/client";
import { UserAvatar } from "@/ui/user-avatar";
import { ArrowLeft, Bell, ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { logoutAction } from "@/modules/auth/actions/auth.actions";
import type { DashboardAlert } from "@/modules/dashboard/dto/dashboard.dto";
import { ROLE_LABELS } from "../labels";
import { MobileNav } from "./app-sidebar";
import { CommandPalette } from "./command-palette";

/**
 * Header usado SOMENTE em `/app/agenda` (visual congelado, não alterar sem aprovação do dono).
 * As demais rotas de `/app/*` usam `AppHeader` (cromo laranja/chumbo da referência).
 */
export function AgendaAppHeader({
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
  const alertCount = alerts.length;

  function openSearch() {
    window.dispatchEvent(new Event("businessos:open-command-palette"));
  }

  return (
    <>
      <header className="app-header sticky top-0 z-30 flex h-[calc(4rem+env(safe-area-inset-top))] min-w-0 items-center gap-2 border-b border-[#3b3d44] bg-[#292c34] px-3 pt-[env(safe-area-inset-top)] text-white sm:gap-3 sm:px-4 lg:px-5 [&_button]:text-white">
        <MobileNav
          role={role}
          flags={flags}
          userInitials={userInitials}
          userName={userName}
          plan={plan}
          companyName={companyName}
          isPlatformAdmin={isPlatformAdmin}
        />
        {chart ? (
          <Link
            href="/app/patients"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-white outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Voltar para Pacientes</span>
          </Link>
        ) : null}

        <button
          type="button"
          onClick={openSearch}
          className="grid size-10 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-white outline-none transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
          aria-label="Buscar"
        >
          <Search className="size-4" />
        </button>

        <button
          type="button"
          onClick={openSearch}
          className="absolute left-1/2 hidden h-11 w-[min(38rem,46vw)] -translate-x-1/2 items-center gap-2 rounded-xl border border-white/[0.04] bg-[#1d1b1a] px-4 text-sm text-slate-300 transition hover:border-white/10 sm:flex"
        >
          <Search className="size-3.5 shrink-0" />
          <span className="truncate">Buscar pacientes, páginas e ações...</span>
            <kbd className="ml-auto hidden rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 md:inline">
            Ctrl K
          </kbd>
        </button>

        <div className="ml-auto flex min-w-0 items-center gap-1.5 sm:gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="relative grid size-10 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-white outline-none transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
                aria-label="Alertas"
              >
                <Bell className="size-4" />
                {alertCount > 0 ? (
                  <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-white">
                    {alertCount > 9 ? "9+" : alertCount}
                  </span>
                ) : null}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[min(18rem,calc(100vw-1.5rem))]">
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
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex h-11 min-w-0 shrink-0 items-center gap-2 rounded-xl bg-white/[0.09] px-2 outline-none ring-offset-background transition hover:bg-white/[0.14] focus-visible:ring-2 focus-visible:ring-ring sm:gap-2.5 sm:px-2.5"
                aria-label="Conta"
              >
                <Avatar className="size-9 overflow-hidden">
                  {userAvatarUrl ? (
                    <AvatarFallback className="bg-transparent p-0">
                      <UserAvatar imageUrl={userAvatarUrl} gender={userGender} label={userName ?? "Usuário"} />
                    </AvatarFallback>
                  ) : (
                    <UserAvatar gender={userGender} label={userName ?? userInitials} />
                  )}
                </Avatar>
                <span className="hidden min-w-0 text-left md:block">
                  <span className="block max-w-[210px] truncate text-[13px] font-semibold leading-4">{userName ?? "Usuário"}</span>
                  <span className="block text-xs leading-4 text-slate-300">{ROLE_LABELS[role]}</span>
                </span>
                <ChevronDown className="hidden size-3.5 text-slate-300 md:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[min(13rem,calc(100vw-1.5rem))]">
              <DropdownMenuLabel className="font-normal">
                <p className="truncate text-sm font-medium">{userName ?? "Usuário"}</p>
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
        </div>
      </header>
      <CommandPalette role={role} flags={flags} />
    </>
  );
}
