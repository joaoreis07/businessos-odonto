"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { FeatureKey, Plan, Role } from "@prisma/client";
import { ChevronDown, Menu, Search, Settings, Shield } from "lucide-react";
import { Brand } from "@/shared/components/brand";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Input } from "@/shared/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/shared/components/ui/sheet";
import { hasPermission } from "@/shared/lib/rbac";
import { cn } from "@/shared/lib/utils";
import { PLAN_LABELS, ROLE_LABELS } from "../labels";
import { APP_NAV_GROUPS, type AppNavItem } from "../nav";

function SidebarContents({
  role,
  flags,
  userInitials,
  userName,
  plan,
  companyName,
  isPlatformAdmin,
  onNavigate,
}: {
  role: Role;
  flags: Record<FeatureKey, boolean>;
  userInitials: string;
  userName: string | null;
  plan: Plan;
  companyName: string;
  isPlatformAdmin: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const visibleItems = useMemo(
    () => APP_NAV_GROUPS.flatMap((group) => group.items).filter((item) => {
      if (!hasPermission(role, item.permission)) return false;
      if (item.feature && !item.ignoreFeatureFlag && !flags[item.feature]) return false;
      return !query.trim() || item.label.toLocaleLowerCase("pt-BR").includes(query.trim().toLocaleLowerCase("pt-BR"));
    }),
    [flags, query, role],
  );
  const agenda = visibleItems.find((item) => item.href === "/app/agenda");
  const modules = visibleItems.filter((item) => !["/app", "/app/agenda", "/app/settings"].includes(item.href));
  const settings = visibleItems.find((item) => item.href === "/app/settings");

  function link(item: AppNavItem, active = isActive(pathname, item.href)) {
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        className={cn(
          "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
          active ? "bg-primary/10 font-semibold text-primary" : "text-slate-800 hover:bg-slate-100",
        )}
      >
        <Icon className={cn("size-[18px] shrink-0", active ? "text-primary" : "text-slate-500")} strokeWidth={1.7} />
        <span className="truncate">{item.label === "Painel" ? "Início" : item.label}</span>
      </Link>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white px-5 pb-4 pt-7 text-slate-900">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-0 pb-5">
        <div className="min-w-0">
          <Brand />
          <p className="mt-2 truncate pl-11 text-xs text-slate-500">{companyName}</p>
        </div>
        <span className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-white">
          <Shield className="size-3" /> {PLAN_LABELS[plan]}
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {visibleItems.find((item) => item.href === "/app") ? link(visibleItems.find((item) => item.href === "/app")!) : null}
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar funcionalidade..."
            className="h-11 rounded-lg border-0 bg-slate-100 pl-10 text-sm placeholder:text-slate-500 focus-visible:ring-primary/30"
          />
        </label>
      </div>

      {!query.trim() && agenda ? (
        <section className="mt-6 border-b border-slate-200 pb-4">
          <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500">Mais acessados</h2>
          {link(agenda)}
        </section>
      ) : null}

      <nav aria-label="Módulos" className="mt-5 min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500">
          {query.trim() ? "Resultados" : "Módulos"}
        </h2>
        <div className="space-y-1">
          {(query.trim() ? visibleItems : modules).map((item) => link(item))}
          {visibleItems.length === 0 ? <p className="px-3 py-4 text-sm text-slate-500">Nenhuma funcionalidade encontrada.</p> : null}
        </div>
        {isPlatformAdmin ? (
          <Link href="/platform" onClick={onNavigate} className="mt-3 flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-800 hover:bg-slate-100">
            <Shield className="size-[18px] text-slate-500" /> Plataforma
          </Link>
        ) : null}
      </nav>

      <div className="mt-4 border-t border-slate-200 pt-3">
        {settings ? (
          <Link href={settings.href} onClick={onNavigate} className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-800 hover:bg-slate-100">
            <Settings className="size-[18px] text-slate-500" /> Configurações
          </Link>
        ) : null}
        <Link href="/app/profile" onClick={onNavigate} className="mt-1 flex min-h-12 items-center gap-3 rounded-lg px-3 py-2 hover:bg-slate-100">
          <Avatar className="size-9"><AvatarFallback className="bg-primary text-xs font-semibold text-white">{userInitials}</AvatarFallback></Avatar>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{userName ?? "Usuário"}</span>
            <span className="block truncate text-xs text-slate-500">{ROLE_LABELS[role]}</span>
          </span>
          <ChevronDown className="size-4 text-slate-500" />
        </Link>
      </div>
    </div>
  );
}

function isActive(pathname: string, href: string) {
  return href === "/app" ? pathname === "/app" : pathname === href || pathname.startsWith(`${href}/`);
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
  return (
    <aside className="app-sidebar fixed inset-y-0 z-40 hidden w-[22rem] flex-col border-r border-slate-200 bg-white text-slate-900 lg:flex">
      <SidebarContents role={role} flags={flags} userInitials={userInitials} userName={userName} plan={plan} companyName="" isPlatformAdmin={isPlatformAdmin} />
    </aside>
  );
}

export function MobileNav({
  role,
  flags,
  userInitials,
  userName,
  plan,
  companyName = "",
  isPlatformAdmin = false,
}: {
  role: Role;
  flags: Record<FeatureKey, boolean>;
  userInitials: string;
  userName: string | null;
  plan: Plan;
  companyName?: string;
  isPlatformAdmin?: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (media.matches) setOpen(false); };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type="button" className="grid size-10 shrink-0 place-items-center rounded-lg text-white outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-ring" aria-label="Abrir menu" aria-expanded={open}>
          <Menu className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="flex w-[min(22rem,calc(100vw-1.5rem))] flex-col gap-0 border-slate-200 bg-white p-0 text-slate-900 sm:max-w-[22rem] [&>[data-slot=sheet-close]]:text-slate-600 [&>[data-slot=sheet-close]]:hover:bg-slate-100">
        <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
        <SheetDescription className="sr-only">Acesse as páginas principais da clínica.</SheetDescription>
        <SidebarContents role={role} flags={flags} userInitials={userInitials} userName={userName} plan={plan} companyName={companyName} isPlatformAdmin={isPlatformAdmin} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
