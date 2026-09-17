"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  ChevronDown,
  ChevronsUpDown,
  Menu,
  Search,
} from "lucide-react";
import { Brand } from "@/shared/components/brand";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/shared/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/shared/components/ui/sheet";
import { cn } from "@/shared/lib/utils";
import { DEMO_ALERTS, DEMO_CLINIC } from "../data";
import { ProfileDialog } from "../dialogs";
import { DEMO_MODULE_ITEMS, DEMO_NAV_ITEMS, isDemoNavActive } from "../nav";
import { DemoStoreProvider, useDemoStore } from "../store";
import { DemoCtaBar } from "./demo-banner";

function NavLinks({ onNavigate, touch = false }: { onNavigate?: () => void; touch?: boolean }) {
  const pathname = usePathname();

  return (
    <nav className="mt-7 flex flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain" aria-label="Demonstração">
      {DEMO_NAV_ITEMS.map(({ href, icon: Icon, label }) => {
        const active = isDemoNavActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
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

function SidebarFooter({ onProfile }: { onProfile: () => void }) {
  const { userName, userInitials } = useDemoStore();
  return (
    <div className="mt-auto pt-3">
      <button
        type="button"
        onClick={onProfile}
        className="flex min-h-11 w-full items-center gap-3 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-left transition hover:bg-white/[0.08]"
      >
        <Avatar className="size-9">
          <AvatarFallback className="bg-primary text-xs font-semibold text-white">
            {userInitials}
          </AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-white">{userName}</span>
          <span className="block truncate text-xs text-sidebar-foreground">{DEMO_CLINIC.roleLabel}</span>
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-sidebar-foreground" />
      </button>
    </div>
  );
}

function DemoSidebar({ onProfile }: { onProfile: () => void }) {
  return (
    <aside className="app-sidebar fixed inset-y-0 z-40 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar px-3 py-5 text-sidebar-foreground lg:flex">
      <div className="px-2">
        <Brand light />
      </div>
      <NavLinks />
      <SidebarFooter onProfile={onProfile} />
    </aside>
  );
}

function DemoMobileNav({ onProfile }: { onProfile: () => void }) {
  const [open, setOpen] = useState(false);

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
          Acesse as telas da demonstração do BusinessOS Odonto.
        </SheetDescription>
        <div className="mb-1 flex items-center px-2 pr-12">
          <Brand light />
        </div>
        <NavLinks onNavigate={close} touch />
        <div onClick={close}>
          <SidebarFooter onProfile={onProfile} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DemoCommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { patients } = useDemoStore();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("businessos:open-command-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("businessos:open-command-palette", onOpen);
    };
  }, []);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Buscar páginas, ações..." />
      <CommandList>
        <CommandEmpty>Nenhum resultado.</CommandEmpty>
        <CommandGroup heading="Navegação">
          {DEMO_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <CommandItem
                key={item.href}
                value={`${item.label} ${item.title}`}
                onSelect={() => go(item.href)}
              >
                <Icon className="mr-2 size-4" />
                {item.label}
              </CommandItem>
            );
          })}
        </CommandGroup>
        <CommandGroup heading="Módulos">
          {DEMO_MODULE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <CommandItem
                key={item.href}
                value={`${item.label} ${item.title}`}
                onSelect={() => go(item.href)}
              >
                <Icon className="mr-2 size-4" />
                {item.label}
              </CommandItem>
            );
          })}
        </CommandGroup>
        <CommandGroup heading="Pacientes">
          {patients.map((patient) => (
            <CommandItem
              key={patient.id}
              value={`${patient.name} ${patient.email}`}
              onSelect={() => go(`/demonstracao/pacientes/${patient.id}`)}
            >
              {patient.name}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Ações">
          <CommandItem value="começar agora cadastro" onSelect={() => go("/register")}>
            Começar agora
          </CommandItem>
          <CommandItem value="voltar ao site" onSelect={() => go("/")}>
            Voltar ao site
          </CommandItem>
          <CommandItem value="entrar login" onSelect={() => go("/login")}>
            Entrar
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

function DemoHeader({ onProfile }: { onProfile: () => void }) {
  const { clinicName, userName, userInitials } = useDemoStore();
  function openSearch() {
    window.dispatchEvent(new Event("businessos:open-command-palette"));
  }

  return (
    <>
      <header className="app-header sticky top-0 z-30 flex h-[calc(3.5rem+env(safe-area-inset-top))] min-w-0 items-center gap-2 border-b border-border bg-card px-3 pt-[env(safe-area-inset-top)] sm:gap-3 sm:px-4 lg:px-8">
        <DemoMobileNav onProfile={onProfile} />

        <button
          type="button"
          onClick={openSearch}
          className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground outline-none transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
          aria-label="Buscar"
        >
          <Search className="size-4" />
        </button>

        <button
          type="button"
          onClick={openSearch}
          className="hidden h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm text-muted-foreground transition hover:border-border-strong hover:bg-muted sm:flex sm:max-w-sm"
        >
          <Search className="size-3.5 shrink-0" />
          <span className="truncate">Buscar pacientes, páginas e ações...</span>
          <kbd className="ml-auto hidden rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground md:inline">
            Ctrl K
          </kbd>
        </button>

        <div className="ml-auto flex min-w-0 items-center gap-1.5 sm:gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring md:h-9 md:w-auto md:gap-2 md:px-3"
                aria-label={`Clínica ${clinicName}`}
              >
                <Building2 className="size-4 text-primary" />
                <span className="hidden max-w-[160px] truncate text-sm font-medium md:inline">
                  {clinicName}
                </span>
                <ChevronDown className="hidden size-3.5 text-muted-foreground md:inline" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[min(16rem,calc(100vw-1.5rem))]">
              <DropdownMenuLabel className="font-normal">
                <p className="text-xs text-muted-foreground">Clínica atual</p>
                <p className="truncate text-sm font-medium">{clinicName}</p>
                <p className="mt-1 text-xs text-muted-foreground">Dados demonstrativos</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="min-h-10">
                <Link href="/demonstracao/configuracoes">Configurações da clínica</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="relative grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground outline-none transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
                aria-label="Alertas"
              >
                <Bell className="size-4" />
                <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-white">
                  {DEMO_ALERTS.length}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[min(18rem,calc(100vw-1.5rem))]">
              <DropdownMenuLabel>Alertas</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {DEMO_ALERTS.map((alert) => (
                <DropdownMenuItem key={alert.id} asChild className="min-h-10">
                  <Link href={alert.href} className="flex flex-col items-start gap-0.5 py-1.5">
                    <span className="text-sm font-medium">{alert.title}</span>
                    <span className="text-xs text-muted-foreground">{alert.description}</span>
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="grid size-10 shrink-0 place-items-center rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring sm:size-8"
                aria-label="Conta"
              >
                <Avatar className="size-8">
                  <AvatarFallback className="bg-primary text-xs font-semibold text-white">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[min(13rem,calc(100vw-1.5rem))]">
              <DropdownMenuLabel className="font-normal">
                <p className="truncate text-sm font-medium">{userName}</p>
                <p className="text-xs text-muted-foreground">{DEMO_CLINIC.roleLabel}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground md:hidden">{clinicName}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="min-h-10" onSelect={onProfile}>
                Perfil
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="min-h-10">
                <Link href="/">Sair</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <DemoCommandPalette />
    </>
  );
}

export function DemoShell({ children }: { children: React.ReactNode }) {
  return (
    <DemoStoreProvider>
      <DemoShellInner>{children}</DemoShellInner>
    </DemoStoreProvider>
  );
}

function DemoShellInner({ children }: { children: React.ReactNode }) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#demo-conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Ir para o conteúdo
      </a>
      <DemoSidebar onProfile={() => setProfileOpen(true)} />
      <div className="app-content min-w-0 lg:pl-60">
        <DemoHeader onProfile={() => setProfileOpen(true)} />
        <div className="border-b border-border bg-brand-50/40 px-3 py-2 sm:px-4 lg:px-8">
          <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
            Demonstração com dados fictícios. Você pode cadastrar, agendar e alterar tudo nesta sessão —
            nada é gravado em clínicas reais.
          </p>
        </div>
        <main
          id="demo-conteudo"
          className="w-full min-w-0 overflow-x-clip p-3 pb-[max(5.5rem,calc(4.75rem+env(safe-area-inset-bottom)))] sm:p-4 lg:px-8 lg:py-5 lg:pb-[max(5.75rem,calc(5rem+env(safe-area-inset-bottom)))]"
        >
          {children}
        </main>
      </div>
      <DemoCtaBar />
      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </div>
  );
}
