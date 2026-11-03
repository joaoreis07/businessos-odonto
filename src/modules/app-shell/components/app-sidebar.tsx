"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { FeatureKey, Plan, Role } from "@prisma/client";
import { Building2, ChevronLeft, ChevronRight, Menu, Settings } from "lucide-react";
import { Brand } from "@/shared/components/brand";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/shared/components/ui/sheet";
import { hasPermission } from "@/shared/lib/rbac";
import { cn } from "@/shared/lib/utils";
import { NIVORA_PRIMARY_NAV, type AppNavItem } from "../nav";

const SIDEBAR_STORAGE_KEY = "nivora-sidebar-collapsed";

function isActive(pathname: string, href: string, mode: "app" | "demo") {
  if (mode === "demo" && href === "/demonstracao") return pathname === "/demonstracao";
  if (mode === "app" && href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarNavLink({
  item,
  pathname,
  collapsed,
  mode,
  onNavigate,
}: {
  item: AppNavItem;
  pathname: string;
  collapsed: boolean;
  mode: "app" | "demo";
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  const active = isActive(pathname, item.href, mode);
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={cn(
        "group relative flex min-h-12 items-center gap-2.5 rounded-lg px-2.5 py-3 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-sidebar-foreground/85 hover:bg-white/10 hover:text-white",
        collapsed && "justify-center px-2",
      )}
    >
      <Icon className={cn("size-5 shrink-0", active ? "text-primary-foreground" : "text-sidebar-foreground/80")} strokeWidth={1.75} />
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
      {item.highlightDot && !active ? (
        <span
          className={cn(
            "absolute rounded-full bg-primary",
            collapsed ? "right-2 top-2 size-2" : "right-3 top-1/2 size-2 -translate-y-1/2",
          )}
          aria-hidden
        />
      ) : null}
    </Link>
  );
}

function SidebarContents({
  role,
  flags,
  userInitials,
  userName: _userName,
  companyName,
  companySubtitle = "",
  collapsed,
  onToggleCollapsed,
  onNavigate,
  mode = "app",
  onProfileClick,
  navItemsOverride,
  showBrand = true,
}: {
  role: Role;
  flags: Record<FeatureKey, boolean>;
  userInitials: string;
  userName: string | null;
  companyName: string;
  companySubtitle?: string;
  collapsed: boolean;
  onToggleCollapsed?: () => void;
  onNavigate?: () => void;
  mode?: "app" | "demo";
  onProfileClick?: () => void;
  navItemsOverride?: AppNavItem[];
  showBrand?: boolean;
}) {
  const pathname = usePathname();
  const visibleItems = useMemo(
    () =>
      navItemsOverride ??
      NIVORA_PRIMARY_NAV.filter((item) => {
            if (!hasPermission(role, item.permission)) return false;
            if (item.feature && !item.ignoreFeatureFlag && !flags[item.feature]) return false;
            return true;
          }),
    [flags, navItemsOverride, role],
  );

  const settingsHref = mode === "demo" ? "/demonstracao/configuracoes" : "/app/settings";
  const settingsItem = visibleItems.find((item) => item.href === settingsHref);

  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col bg-[var(--nivora-marine)] text-sidebar-foreground",
        collapsed ? "px-2 py-3" : "px-3 pb-16 pt-4",
      )}
    >
      {showBrand ? (
        <div className={cn("border-b border-white/10 pb-4", collapsed ? "flex flex-col items-center gap-2" : "flex items-center justify-between gap-1")}>
          <Brand light logoOnly={collapsed} />
          {onToggleCollapsed ? (
            <button type="button" onClick={onToggleCollapsed} className="grid size-8 shrink-0 place-items-center rounded-lg text-sidebar-foreground/70 transition hover:bg-white/10 hover:text-white" aria-label={collapsed ? "Expandir menu" : "Recolher menu"}>
              {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
            </button>
          ) : null}
        </div>
      ) : null}

      <nav aria-label="Módulos principais" className={cn("min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain", showBrand ? "mt-6" : "mt-2")}>
        {visibleItems
          .filter((item) => item.href !== settingsHref)
          .map((item) => (
            <SidebarNavLink
              key={item.href}
              item={item}
              pathname={pathname}
              collapsed={collapsed}
              mode={mode}
              onNavigate={onNavigate}
            />
          ))}
      </nav>

      <div className="mt-auto space-y-8 border-t border-white/10 pt-3">
        {settingsItem ? (
          <SidebarNavLink
            item={settingsItem}
            pathname={pathname}
            collapsed={collapsed}
            mode={mode}
            onNavigate={onNavigate}
          />
        ) : (
          <Link
            href={settingsHref}
            onClick={onNavigate}
            className={cn(
              "flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-sidebar-foreground/90 hover:bg-white/10",
              collapsed && "justify-center px-2",
            )}
          >
            <Settings className="size-[18px] shrink-0" strokeWidth={1.75} />
            {!collapsed ? "Configurações" : null}
          </Link>
        )}

        {!collapsed ? (
          <div className="rounded-xl bg-white/[0.06] px-2.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-primary/15 text-primary">
                <Building2 className="size-4" strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium leading-tight text-white">
                  {companyName}
                </span>
                {companySubtitle ? (
                  <span className="mt-0.5 block truncate text-[11px] leading-snug text-sidebar-foreground/65">
                    {companySubtitle}
                  </span>
                ) : null}
              </span>
            </div>
          </div>
        ) : onProfileClick ? (
          <button
            type="button"
            onClick={() => {
              onProfileClick();
              onNavigate?.();
            }}
            className="mx-auto grid size-9 place-items-center rounded-lg bg-white/10 text-white hover:bg-white/15"
            aria-label="Perfil"
          >
            <Avatar className="size-7">
              <AvatarFallback className="bg-primary text-[10px] font-semibold text-white">
                {userInitials}
              </AvatarFallback>
            </Avatar>
          </button>
        ) : (
          <Link
            href="/app/profile"
            onClick={onNavigate}
            className="mx-auto grid size-9 place-items-center rounded-lg bg-white/10 hover:bg-white/15"
            aria-label="Perfil"
          >
            <Avatar className="size-7">
              <AvatarFallback className="bg-primary text-[10px] font-semibold text-white">
                {userInitials}
              </AvatarFallback>
            </Avatar>
          </Link>
        )}
      </div>
    </div>
  );
}

export function AppSidebar({
  role,
  flags,
  userInitials,
  userName,
  companyName,
  companySubtitle,
  collapsed,
  onToggleCollapsed,
  mode = "app",
  onProfileClick,
  navItemsOverride,
}: {
  role: Role;
  flags: Record<FeatureKey, boolean>;
  userInitials: string;
  userName: string | null;
  companyName: string;
  companySubtitle?: string;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mode?: "app" | "demo";
  onProfileClick?: () => void;
  navItemsOverride?: AppNavItem[];
}) {
  return (
    <aside
      className={cn(
        "app-sidebar fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-[var(--nivora-marine)] bg-[var(--nivora-marine)] transition-[width] duration-200 lg:flex",
        collapsed ? "w-[var(--nivora-sidebar-width-collapsed)]" : "w-[var(--nivora-sidebar-width)]",
      )}
      aria-label="Navegação principal"
    >
      <SidebarContents
        role={role}
        flags={flags}
        userInitials={userInitials}
        userName={userName}
        companyName={companyName}
        companySubtitle={companySubtitle}
        collapsed={collapsed}
        onToggleCollapsed={onToggleCollapsed}
        mode={mode}
        onProfileClick={onProfileClick}
        navItemsOverride={navItemsOverride}
        showBrand
      />
    </aside>
  );
}

export function MobileNav({
  role,
  flags,
  userInitials,
  userName,
  companyName = "",
  companySubtitle = "",
  isPlatformAdmin = false,
  mode = "app",
  onProfileClick,
  navItemsOverride,
}: {
  role: Role;
  flags: Record<FeatureKey, boolean>;
  userInitials: string;
  userName: string | null;
  plan: Plan;
  companyName?: string;
  companySubtitle?: string;
  isPlatformAdmin?: boolean;
  mode?: "app" | "demo";
  onProfileClick?: () => void;
  navItemsOverride?: AppNavItem[];
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  void isPlatformAdmin;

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
        className="flex w-[min(18rem,calc(100vw-1.5rem))] flex-col gap-0 border-[var(--nivora-marine)] bg-[var(--nivora-marine)] p-0 sm:max-w-[18rem] [&>[data-slot=sheet-close]]:text-white [&>[data-slot=sheet-close]]:hover:bg-white/10"
      >
        <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
        <SheetDescription className="sr-only">Módulos principais do Nivora Odonto.</SheetDescription>
        <SidebarContents
          role={role}
          flags={flags}
          userInitials={userInitials}
          userName={userName}
          companyName={companyName}
          companySubtitle={companySubtitle}
          collapsed={false}
          mode={mode}
          onProfileClick={onProfileClick}
          navItemsOverride={navItemsOverride}
          onNavigate={() => setOpen(false)}
        />
      </SheetContent>
    </Sheet>
  );
}

export function useNivoraSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const width = collapsed
      ? "var(--nivora-sidebar-width-collapsed)"
      : "var(--nivora-sidebar-width)";
    document.documentElement.style.setProperty("--nivora-sidebar-current", width);
  }, [collapsed]);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  return { collapsed, toggleCollapsed };
}
