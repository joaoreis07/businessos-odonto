"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Bell, ChevronDown, Headset, MessageSquare, Search, Video } from "lucide-react";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { cn } from "@/shared/lib/utils";

const SEARCH_PLACEHOLDER = "Encontre pacientes ou funções do sistema";

export function ReferenceAppHeader({
  menuButton,
  showBackToAgenda = false,
  userName,
  userRole,
  userInitials,
  onSearchClick,
  alertCount = 0,
  alertItems,
  accountMenu,
}: {
  menuButton: ReactNode;
  showBackToAgenda?: boolean;
  userName: string;
  userRole: string;
  userInitials: string;
  onSearchClick: () => void;
  alertCount?: number;
  alertItems?: ReactNode;
  accountMenu?: ReactNode;
}) {
  return (
    <header
      className={cn(
        "app-header sticky top-0 z-30 flex h-[calc(64px+env(safe-area-inset-top))] min-w-0 items-center gap-3 border-b border-black/20 bg-[var(--header)] px-3 pt-[env(safe-area-inset-top)] text-white sm:px-4 lg:px-5",
        "[&_button]:text-white",
      )}
    >
      {menuButton}

      {showBackToAgenda ? (
        <Link
          href="/demonstracao/agenda"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-1 text-base font-medium text-white outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/30"
        >
          <ArrowLeft className="size-5" strokeWidth={1.8} />
          <span className="hidden sm:inline">Voltar para Agenda</span>
        </Link>
      ) : null}

      <button
        type="button"
        onClick={onSearchClick}
        className="grid size-10 shrink-0 place-items-center rounded-lg text-white outline-none transition hover:bg-white/10 sm:hidden"
        aria-label="Buscar"
      >
        <Search className="size-5" strokeWidth={1.8} />
      </button>

      <button
        type="button"
        onClick={onSearchClick}
        className="absolute left-1/2 hidden h-10 w-[min(615px,46vw)] -translate-x-1/2 items-center gap-2.5 rounded-[10px] bg-[var(--header-search)] px-3.5 text-[15px] text-[#8ea3c7] transition hover:brightness-110 sm:flex"
      >
        <Search className="size-[18px] shrink-0" strokeWidth={1.8} />
        <span className="truncate">{SEARCH_PLACEHOLDER}</span>
      </button>

      <div className="ml-auto flex min-w-0 items-center gap-[10px] sm:gap-[14px] lg:gap-[18px]">
        <button type="button" aria-label="Vídeo" className="grid size-[26px] place-items-center rounded-md hover:bg-white/10">
          <Video className="size-[26px] text-[#E5484D]" strokeWidth={1.8} />
        </button>
        <button type="button" aria-label="Suporte" className="grid size-[26px] place-items-center rounded-md hover:bg-white/10">
          <Headset className="size-[26px]" strokeWidth={1.8} />
        </button>
        <button type="button" aria-label="Mensagens" className="grid size-[26px] place-items-center rounded-md hover:bg-white/10">
          <MessageSquare className="size-[26px]" strokeWidth={1.8} />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="relative grid size-[26px] shrink-0 place-items-center rounded-md outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/30"
              aria-label="Alertas"
            >
              <Bell className="size-[26px]" strokeWidth={1.8} />
              {alertCount > 0 ? (
                <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-white">
                  {alertCount}
                </span>
              ) : null}
            </button>
          </DropdownMenuTrigger>
          {alertItems ? (
            <DropdownMenuContent align="end" className="w-[min(18rem,calc(100vw-1.5rem))]">
              {alertItems}
            </DropdownMenuContent>
          ) : null}
        </DropdownMenu>

        <span className="hidden h-8 w-px bg-white/15 sm:block" aria-hidden />

        {accountMenu ?? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex h-12 max-w-[min(18rem,42vw)] shrink-0 items-center gap-2.5 rounded-xl bg-white/[0.08] px-2.5 outline-none ring-offset-background transition hover:bg-white/[0.14] focus-visible:ring-2 focus-visible:ring-white/30 sm:px-3"
                aria-label="Conta"
              >
                <Avatar className="size-[46px]">
                  <AvatarFallback className="bg-primary text-sm font-bold text-white">{userInitials}</AvatarFallback>
                </Avatar>
                <span className="hidden min-w-0 text-left md:block">
                  <span className="block truncate text-[13px] font-bold uppercase leading-4 tracking-[0.01em]">
                    {userName}
                  </span>
                  <span className="block truncate text-xs leading-4 text-[#9db2d6]">{userRole}</span>
                </span>
                <ChevronDown className="hidden size-4 text-[#9db2d6] md:block" strokeWidth={1.8} />
              </button>
            </DropdownMenuTrigger>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
