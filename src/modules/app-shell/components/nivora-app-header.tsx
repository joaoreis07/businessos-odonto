"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Bell, Building2, ChevronDown, Search } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { UserAvatar } from "@/ui/user-avatar";
import type { AvatarGender } from "@/ui/user-avatar-kind";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";

const SEARCH_PLACEHOLDER = "Buscar pacientes, agendamentos, orçamentos...";

export function NivoraAppHeader({
  menuButton,
  desktopMenuButton,
  backLink,
  companyName,
  onSearchClick,
  alertCount = 0,
  alertMenu,
  accountMenu,
  className,
}: {
  menuButton?: ReactNode;
  desktopMenuButton?: ReactNode;
  backLink?: { href: string; label: string };
  companyName: string;
  onSearchClick: () => void;
  alertCount?: number;
  alertMenu: ReactNode;
  accountMenu: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-[var(--nivora-header-height)] min-w-0 items-center gap-2 border-b border-[var(--nivora-border)] bg-[var(--nivora-surface)] px-3 pt-[env(safe-area-inset-top)] sm:gap-3 sm:px-5 lg:px-4",
        className,
      )}
    >
      {menuButton}
      {desktopMenuButton}

      {backLink ? (
        <Link
          href={backLink.href}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-foreground outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" />
          <span className="hidden sm:inline">{backLink.label}</span>
        </Link>
      ) : null}

      <button
        type="button"
        onClick={onSearchClick}
        className="grid size-10 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        aria-label="Buscar"
      >
        <Search className="size-4" />
      </button>

      <button
        type="button"
        onClick={onSearchClick}
        className="relative hidden h-10 min-w-0 flex-1 items-center gap-2.5 rounded-[var(--nivora-radius-pill)] border border-[var(--nivora-border)] bg-[#f8fafc] px-4 text-left text-sm text-muted-foreground transition hover:border-primary/25 hover:bg-white lg:flex lg:max-w-[min(40rem,41vw)]"
      >
        <Search className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
        <span className="truncate">{SEARCH_PLACEHOLDER}</span>
        <kbd className="ml-auto hidden rounded-md border border-[var(--nivora-border)] bg-white px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground xl:inline">
          Ctrl + K
        </kbd>
      </button>

      <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-1.5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="relative grid size-10 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Notificações"
            >
              <Bell className="size-[18px]" strokeWidth={1.75} />
              {alertCount > 0 ? (
                <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive ring-2 ring-white" />
              ) : null}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[min(18rem,calc(100vw-1.5rem))]">
            {alertMenu}
          </DropdownMenuContent>
        </DropdownMenu>

        <button
          type="button"
          onClick={onSearchClick}
          className="hidden h-9 max-w-[min(14rem,30vw)] shrink-0 items-center gap-2 truncate rounded-lg border border-[var(--nivora-border)] bg-white px-2.5 text-sm font-medium text-foreground transition hover:border-primary/25 md:flex"
          aria-label={`Clínica: ${companyName}`}
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
            <Building2 className="size-3.5" strokeWidth={1.75} />
          </span>
          <span className="truncate">{companyName}</span>
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
        </button>

        {accountMenu}
      </div>
    </header>
  );
}

export function NivoraAccountMenuTrigger({
  userName,
  userRole,
  userInitials,
  userAvatarUrl = null,
  userGender = null,
  ...buttonProps
}: Omit<React.ComponentProps<"button">, "children"> & {
  userName: string;
  userRole: string;
  userInitials: string;
  userAvatarUrl?: string | null;
  userGender?: AvatarGender | null;
}) {
  return (
    <button
      type="button"
      className="flex h-11 min-w-0 shrink-0 items-center gap-2 rounded-xl border border-[var(--nivora-border)] bg-white px-2 outline-none transition hover:border-primary/25 focus-visible:ring-2 focus-visible:ring-ring sm:gap-2.5 sm:px-2.5"
      aria-label="Conta"
      {...buttonProps}
    >
      <Avatar className="size-9 overflow-hidden">
        {userAvatarUrl ? (
          <AvatarFallback className="bg-transparent p-0">
            <UserAvatar imageUrl={userAvatarUrl} gender={userGender} label={userName} />
          </AvatarFallback>
        ) : (
          <UserAvatar gender={userGender} label={userName || userInitials} />
        )}
      </Avatar>
      <span className="hidden min-w-0 text-left md:block">
        <span className="block max-w-[180px] truncate text-sm font-semibold leading-4 text-foreground">
          {userName}
        </span>
        <span className="block truncate text-xs text-muted-foreground">{userRole}</span>
      </span>
      <ChevronDown className="hidden size-3.5 text-muted-foreground md:block" />
    </button>
  );
}
