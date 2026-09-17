"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { FeatureKey, Plan, Role } from "@prisma/client";
import { ChevronsUpDown, Menu, Shield } from "lucide-react";
import { Brand } from "@/shared/components/brand";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/shared/components/ui/sheet";
import { hasPermission } from "@/shared/lib/rbac";
import { cn } from "@/shared/lib/utils";
import { ROLE_LABELS } from "../labels";
import { APP_NAV_GROUPS } from "../nav";

function NavLinks({
  role,
  flags,
  onNavigate,
  touch = false,
}: {
  role: Role;
  flags: Record<FeatureKey, boolean>;
  onNavigate?: () => void;
  touch?: boolean;
}) {
  const pathname = usePathname();

  return (
    <nav className="mt-7 flex flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain">
      {APP_NAV_GROUPS.flatMap((group) =>
        group.items.filter((item) => {
          if (!hasPermission(role, item.permission)) return false;
          if (item.feature && !item.ignoreFeatureFlag && !flags[item.feature]) return false;
          return true;
        }),
      ).map(({ href, icon: Icon, label }) => {
        const active =
          href === "/app"
            ? pathname === "/app"
            : pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 text-sm transition-colors",
              touch ? "min-h-11 py-2.5" : "py-2",
              active
                ? "bg-primary font-semibold text-white shadow-sm"
                : "text-sidebar-foreground hover:bg-white/[0.07] hover:text-white",
            )}
          >
            <Icon className="size-[18px] shrink-0" strokeWidth={1.6} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarFooter({
  userInitials,
  userName,
  role,
}: {
  userInitials: string;
  userName: string | null;
  role: Role;
}) {
  return (
    <div className="mt-auto pt-3">
      <Link
        href="/app/profile"
        className="flex min-h-11 items-center gap-3 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 transition hover:bg-white/[0.08]"
      >
        <Avatar className="size-9">
          <AvatarFallback className="bg-primary text-xs font-semibold text-white">
            {userInitials}
          </AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-white">
            {userName ?? "Usuário"}
          </span>
          <span className="block truncate text-xs text-sidebar-foreground">{ROLE_LABELS[role]}</span>
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-sidebar-foreground" />
      </Link>
    </div>
  );
}

function PlatformLink({
  onNavigate,
  touch = false,
}: {
  onNavigate?: () => void;
  touch?: boolean;
}) {
  const pathname = usePathname();
  const active = pathname.startsWith("/platform");

  return (
    <Link
      href="/platform"
      onClick={onNavigate}
      className={cn(
        "mt-3 flex items-center gap-3 rounded-lg px-3 text-sm transition-colors",
        touch ? "min-h-11 py-2.5" : "py-2.5",
        active
          ? "bg-primary font-semibold text-white shadow-sm"
          : "text-sidebar-foreground hover:bg-white/[0.07] hover:text-white",
      )}
    >
      <Shield className="size-[18px] shrink-0" strokeWidth={1.75} />
      Plataforma
    </Link>
  );
}

export function AppSidebar({
  role,
  flags,
  userInitials,
  userName,
  plan,
  isPlatformAdmin = false,
}: {
  role: Role;
  flags: Record<FeatureKey, boolean>;
  userInitials: string;
  userName: string | null;
  plan: Plan;
  isPlatformAdmin?: boolean;
}) {
  void plan;
  return (
    <aside className="app-sidebar fixed inset-y-0 z-40 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar px-3 py-5 text-sidebar-foreground lg:flex">
      <div className="px-2">
        <Brand light />
      </div>
      <NavLinks role={role} flags={flags} />
      {isPlatformAdmin ? <PlatformLink /> : null}
      <SidebarFooter userInitials={userInitials} userName={userName} role={role} />
    </aside>
  );
}

export function MobileNav({
  role,
  flags,
  userInitials,
  userName,
  plan,
  isPlatformAdmin = false,
}: {
  role: Role;
  flags: Record<FeatureKey, boolean>;
  userInitials: string;
  userName: string | null;
  plan: Plan;
  isPlatformAdmin?: boolean;
}) {
  const [open, setOpen] = useState(false);
  void plan;

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  function close() {
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="grid size-10 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          aria-label="Abrir menu"
          aria-expanded={open}
        >
          <Menu className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="flex w-[min(18.5rem,calc(100vw-2.5rem))] flex-col gap-0 border-sidebar-border bg-sidebar p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-sidebar-foreground sm:max-w-[18.5rem] [&>[data-slot=sheet-close]]:text-sidebar-foreground [&>[data-slot=sheet-close]]:hover:bg-white/[0.07]"
      >
        <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
        <SheetDescription className="sr-only">
          Acesse as páginas principais da clínica.
        </SheetDescription>
        <div className="mb-1 flex items-center px-2 pr-12">
          <Brand light />
        </div>
        <NavLinks role={role} flags={flags} onNavigate={close} touch />
        {isPlatformAdmin ? <PlatformLink onNavigate={close} touch /> : null}
        <div onClick={close}>
          <SidebarFooter userInitials={userInitials} userName={userName} role={role} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
