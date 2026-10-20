"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, Search } from "lucide-react";
import { BellIcon, ChatIcon, HeadsetIcon, VideoIcon } from "@/ui/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { UserAvatar } from "@/ui/user-avatar";
import type { AvatarGender } from "@/ui/user-avatar-kind";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { cn } from "@/shared/lib/utils";
import { HEADER_SEARCH_MAX_PX, headerSearchClass, headerSearchWideClass } from "@/modules/app-shell/header-layout";

const SEARCH_PLACEHOLDER = "Encontre pacientes ou funções do sistema";

/** Botão da conta do usuário (pílula): foto, nome em maiúsculas, cargo e chevron. Medidas: tela_1.png. */
export function ReferenceAccountButton({
  userName,
  userRole,
  userInitials,
  userImageSrc,
  userGender,
  ...buttonProps
}: Omit<React.ComponentProps<"button">, "children"> & {
  userName: string;
  userRole: string;
  userInitials: string;
  userImageSrc?: string;
  userGender?: AvatarGender;
}) {
  return (
    <button
      type="button"
      className="flex h-[55px] max-w-[min(20rem,42vw)] shrink-0 items-center gap-[11px] rounded-2xl bg-[var(--header-pill)] pl-[5px] pr-3.5 md:w-[315px] outline-none transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white/30"
      aria-label="Conta"
      {...buttonProps}
    >
      <Avatar className="size-[46px]">
        {userImageSrc ? <AvatarImage src={userImageSrc} alt="" /> : <UserAvatar gender={userGender} label={userName} />}
        {userImageSrc ? <AvatarFallback className="bg-primary text-sm font-bold text-white">{userInitials}</AvatarFallback> : null}
      </Avatar>
      <span className="hidden min-w-0 flex-1 text-left md:block">
        <span className="block truncate text-[17px] font-bold uppercase leading-[21px] text-[#e7e5e4]">{userName}</span>
        <span className="block truncate text-[15px] leading-[21px] text-[var(--header-muted)]">{userRole}</span>
      </span>
      <ChevronDown className="hidden size-4 text-[var(--header-muted)] md:block" strokeWidth={1.8} />
    </button>
  );
}

export function ReferenceAppHeader({
  menuButton,
  backLink,
  userName,
  userRole,
  userInitials,
  userImageSrc,
  onSearchClick,
  alertCount = 0,
  alertItems,
  accountMenu,
}: {
  menuButton: ReactNode;
  /** Link "Voltar" à esquerda da busca (ex.: ficha do paciente). */
  backLink?: { href: string; label: string };
  userName: string;
  userRole: string;
  userInitials: string;
  userImageSrc?: string;
  onSearchClick: () => void;
  /** Só entra no `aria-label` do sino: a referência não mostra badge. */
  alertCount?: number;
  alertItems?: ReactNode;
  accountMenu?: ReactNode;
}) {
  return (
    <header
      className={cn(
        "app-header relative sticky top-0 z-30 flex h-[calc(64px+env(safe-area-inset-top))] min-w-0 items-center gap-3 bg-[var(--header)] px-3 pt-[env(safe-area-inset-top)] text-white sm:px-4 lg:px-[17px]",
        "[&_button]:text-[#d6d3d1]",
      )}
    >
      <div className="z-10 flex shrink-0 items-center gap-2">
        {menuButton}

        {backLink ? (
          <Link
            href={backLink.href}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-1 text-base font-medium text-white outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/30"
          >
            <ArrowLeft className="size-5" strokeWidth={1.8} />
            <span className="hidden sm:inline">{backLink.label}</span>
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
      </div>

      <button
        type="button"
        onClick={onSearchClick}
        className={headerSearchWideClass()}
        style={{ maxWidth: HEADER_SEARCH_MAX_PX }}
      >
        <Search className="size-[18px] shrink-0" strokeWidth={1.8} />
        <span className="truncate">{SEARCH_PLACEHOLDER}</span>
      </button>

      <div className="flex min-w-0 flex-1 justify-center px-2 min-[1775px]:hidden">
        <button
          type="button"
          onClick={onSearchClick}
          className={headerSearchClass()}
          style={{ maxWidth: HEADER_SEARCH_MAX_PX }}
        >
          <Search className="size-[18px] shrink-0" strokeWidth={1.8} />
          <span className="truncate">{SEARCH_PLACEHOLDER}</span>
        </button>
      </div>

      <div className="z-10 ml-auto flex shrink-0 items-center">
        <div className="flex items-center gap-[10px] sm:gap-[14px] lg:gap-[22px]">
          <button type="button" aria-label="Vídeo" className="grid size-[26px] place-items-center rounded-md hover:bg-white/10">
            <VideoIcon className="size-[26px]" />
          </button>
          <button type="button" aria-label="Suporte" className="grid size-[26px] place-items-center rounded-md hover:bg-white/10">
            <HeadsetIcon className="size-[26px]" />
          </button>
          <button type="button" aria-label="Mensagens" className="grid size-[26px] place-items-center rounded-md hover:bg-white/10">
            <ChatIcon className="size-[26px]" />
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="grid size-[26px] shrink-0 place-items-center rounded-md outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/30"
                aria-label={alertCount > 0 ? `Alertas (${alertCount})` : "Alertas"}
              >
                <BellIcon className="size-[26px]" />
              </button>
            </DropdownMenuTrigger>
            {alertItems ? (
              <DropdownMenuContent align="end" className="w-[min(18rem,calc(100vw-1.5rem))]">
                {alertItems}
              </DropdownMenuContent>
            ) : null}
          </DropdownMenu>
        </div>

        <div className="ml-3 sm:ml-4">
          {accountMenu ?? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <ReferenceAccountButton
                  userName={userName}
                  userRole={userRole}
                  userInitials={userInitials}
                  userImageSrc={userImageSrc}
                />
              </DropdownMenuTrigger>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
