"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronDown, ChevronsUpDown, Headset, Menu, MessageSquare, Search, Video } from "lucide-react";
import { ReferenceAccountButton, ReferenceAppHeader } from "@/shared/components/reference-app-header";
import { Brand } from "@/shared/components/brand";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Input } from "@/shared/components/ui/input";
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

function NavLinks({ onNavigate, query }: { onNavigate?: () => void; query: string }) {
  const pathname = usePathname();
  const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
  const home = DEMO_NAV_ITEMS.find((item) => item.href === "/demonstracao")!;
  const agenda = DEMO_NAV_ITEMS.find((item) => item.href === "/demonstracao/agenda")!;
  const settings = DEMO_NAV_ITEMS.find((item) => item.href === "/demonstracao/configuracoes")!;
  const modules = [...DEMO_NAV_ITEMS.filter((item) => !["/demonstracao", "/demonstracao/agenda", "/demonstracao/configuracoes"].includes(item.href)), ...DEMO_MODULE_ITEMS];
  const filtered = [...DEMO_NAV_ITEMS, ...DEMO_MODULE_ITEMS].filter((item) => !normalizedQuery || item.label.toLocaleLowerCase("pt-BR").includes(normalizedQuery));
  const renderLink = ({ href, label, icon: Icon }: (typeof DEMO_NAV_ITEMS)[number], active = isDemoNavActive(pathname, href)) => (
    <Link key={href} href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={cn("flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors", active ? "bg-primary/10 font-semibold text-primary" : "text-slate-800 hover:bg-slate-100")}>
      <Icon className={cn("size-[18px] shrink-0", active ? "text-primary" : "text-slate-500")} strokeWidth={1.7} />
      <span className="truncate">{label === "Painel" ? "Início" : label}</span>
    </Link>
  );

  return (
    <>
      {normalizedQuery ? (
        <nav className="mt-5 min-h-0 flex-1 overflow-y-auto" aria-label="Resultados de navegação">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500">Resultados</p>
          {filtered.map((item) => renderLink(item))}
          {filtered.length === 0 ? <p className="px-3 py-4 text-sm text-slate-500">Nenhuma funcionalidade encontrada.</p> : null}
        </nav>
      ) : (
        <>
          {renderLink(home)}
          <section className="mt-6 border-b border-slate-200 pb-4">
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500">Mais acessados</p>
            {renderLink(agenda)}
          </section>
          <nav className="mt-5 min-h-0 flex-1 overflow-y-auto" aria-label="Módulos">
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500">Módulos</p>
            <div className="space-y-1">{modules.map((item) => renderLink(item))}</div>
          </nav>
          <div className="mt-3 border-t border-slate-200 pt-3">{renderLink(settings)}</div>
        </>
      )}
    </>
  );
}

function SidebarFooter({ onProfile }: { onProfile: () => void }) {
  const { userName, userInitials } = useDemoStore();
  return (
    <div className="mt-auto pt-3">
      <button
        type="button"
        onClick={onProfile}
        className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-slate-100"
      >
        <Avatar className="size-9">
          <AvatarFallback className="bg-primary text-xs font-semibold text-white">
            {userInitials}
          </AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-slate-900">{userName}</span>
          <span className="block truncate text-xs text-slate-500">{DEMO_CLINIC.roleLabel}</span>
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-sidebar-foreground" />
      </button>
    </div>
  );
}

function DemoMobileNav({
  onProfile,
  iconClassName = "size-5",
  iconStrokeWidth,
}: {
  onProfile: () => void;
  iconClassName?: string;
  iconStrokeWidth?: number;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { clinicName } = useDemoStore();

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
          className="grid size-10 shrink-0 place-items-center rounded-lg text-white outline-none transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Abrir menu"
          aria-expanded={open}
        >
          <Menu className={iconClassName} strokeWidth={iconStrokeWidth} />
        </button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="flex w-[min(22rem,calc(100vw-1.5rem))] flex-col gap-0 border-slate-200 bg-white p-0 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-slate-900 sm:max-w-[22rem] [&>[data-slot=sheet-close]]:text-slate-600 [&>[data-slot=sheet-close]]:hover:bg-slate-100"
      >
        <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
        <SheetDescription className="sr-only">
          Acesse as telas da demonstração do BusinessOS Odonto.
        </SheetDescription>
        <div className="flex min-h-0 flex-1 flex-col px-5 pb-4 pt-7">
          <div className="mb-5 border-b border-slate-200 pb-5">
            <Brand />
            <p className="mt-2 truncate pl-11 text-xs text-slate-500">{clinicName}</p>
            <span className="mt-3 inline-flex rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-white">Demonstração</span>
          </div>
          <label className="relative mb-4 block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar funcionalidade..." className="h-11 border-0 bg-slate-100 pl-10" />
          </label>
          <NavLinks onNavigate={close} query={query} />
          {!query.trim() ? <div className="mt-3 border-t border-slate-200 pt-3" onClick={close}><SidebarFooter onProfile={onProfile} /></div> : null}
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
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

/**
 * Header da Agenda — VISUAL CONGELADO (navy #0b1a33, 54px, "BUSINESSOS ODONTO").
 * Não alterar sem aprovação explícita. Ver docs/DESIGN.md.
 */
function FrozenAgendaHeader({ onProfile, onSearch }: { onProfile: () => void; onSearch: () => void }) {
  const { clinicName, userName } = useDemoStore();
  return (
    <header className="app-header sticky top-0 z-30 flex h-[calc(54px+env(safe-area-inset-top))] min-w-0 items-center gap-4 border-b border-[#152a4a] bg-[#0b1a33] px-4 pt-[env(safe-area-inset-top)] text-white [&_button]:text-white">
      <DemoMobileNav onProfile={onProfile} />
      <div className="hidden shrink-0 text-[13px] font-bold tracking-[.5px] sm:block">BUSINESSOS <span className="text-[#4d94ff]">ODONTO</span></div>
      <button
        type="button"
        onClick={onSearch}
        className="grid size-10 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-white outline-none transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
        aria-label="Buscar"
      >
        <Search className="size-4" />
      </button>
      <button
        type="button"
        onClick={onSearch}
        className="absolute left-1/2 hidden h-[34px] w-[min(640px,46vw)] -translate-x-1/2 items-center gap-2 rounded-lg border border-[#234274] bg-[#13294d] px-3 text-sm text-slate-300 transition sm:flex"
      >
        <Search className="size-3.5 shrink-0" />
        <span className="truncate">Encontre pacientes ou funções do sistema</span>
      </button>
      <div className="ml-auto flex min-w-0 items-center gap-1.5 sm:gap-2">
        <button type="button" aria-label="Vídeo" className="grid size-9 place-items-center rounded-md hover:bg-white/10"><Video className="size-[18px]" /></button>
        <button type="button" aria-label="Suporte" className="grid size-9 place-items-center rounded-md hover:bg-white/10"><Headset className="size-[18px]" /></button>
        <button type="button" aria-label="Mensagens" className="grid size-9 place-items-center rounded-md hover:bg-white/10"><MessageSquare className="size-[18px]" /></button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className="relative grid size-9 shrink-0 place-items-center rounded-md text-white outline-none transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-ring" aria-label="Alertas">
              <Bell className="size-4" />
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
            <button type="button" className="flex h-10 min-w-0 shrink-0 items-center gap-2 rounded-full px-2 outline-none ring-offset-background transition hover:bg-white/[0.14] focus-visible:ring-2 focus-visible:ring-ring" aria-label="Conta">
              <Avatar className="size-[34px]">
                <AvatarFallback className="bg-primary text-xs font-semibold text-white">J</AvatarFallback>
              </Avatar>
              <span className="hidden min-w-0 text-left md:block">
                <span className="block max-w-[210px] truncate text-[13px] font-semibold leading-4">JOÃO GABRIEL SILVA REIS</span>
                <span className="block text-xs leading-4 text-slate-300">Auxiliar Técnico</span>
              </span>
              <ChevronDown className="hidden size-3.5 text-slate-300 md:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[min(13rem,calc(100vw-1.5rem))]">
            <DropdownMenuLabel className="font-normal">
              <p className="truncate text-sm font-medium">{userName}</p>
              <p className="text-xs text-muted-foreground">{DEMO_CLINIC.roleLabel}</p>
              <p className="mt-1 truncate text-xs text-muted-foreground md:hidden">{clinicName}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="min-h-10" onSelect={onProfile}>Perfil</DropdownMenuItem>
            <DropdownMenuItem asChild className="min-h-10"><Link href="/">Sair</Link></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

function DemoHeader({ onProfile }: { onProfile: () => void }) {
  const pathname = usePathname();
  const { clinicName, userName, userInitials } = useDemoStore();
  const showBackToAgenda = pathname.startsWith("/demonstracao/pacientes/");
  const isAgenda = pathname === "/demonstracao/agenda";

  function openSearch() {
    window.dispatchEvent(new Event("businessos:open-command-palette"));
  }

  if (isAgenda) {
    return (
      <>
        <FrozenAgendaHeader onProfile={onProfile} onSearch={openSearch} />
        <DemoCommandPalette />
      </>
    );
  }

  const accountMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ReferenceAccountButton
          userName={userName}
          userRole={DEMO_CLINIC.roleLabel}
          userInitials={userInitials}
          userImageSrc={DEMO_CLINIC.userImageSrc}
        />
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
  );

  return (
    <>
      <ReferenceAppHeader
        menuButton={<DemoMobileNav onProfile={onProfile} iconClassName="size-6" iconStrokeWidth={1.5} />}
        backLink={showBackToAgenda ? { href: "/demonstracao/agenda", label: "Voltar para Agenda" } : undefined}
        userName={userName}
        userRole={DEMO_CLINIC.roleLabel}
        userInitials={userInitials}
        userImageSrc={DEMO_CLINIC.userImageSrc}
        onSearchClick={openSearch}
        alertCount={DEMO_ALERTS.length}
        alertItems={
          <>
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
          </>
        }
        accountMenu={accountMenu}
      />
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
  const pathname = usePathname();
  const isAgenda = pathname === "/demonstracao/agenda" || pathname.startsWith("/demonstracao/agenda/");
  const isHome = pathname === "/demonstracao";
  const isPatientArea = pathname.startsWith("/demonstracao/pacientes");
  const isPatientChart = /^\/demonstracao\/pacientes\/[^/]+/.test(pathname);
  const hideBanners = isAgenda || isHome || isPatientArea;
  const edgeToEdge = isAgenda || isHome || isPatientChart;

  return (
    <div className={cn("min-h-screen bg-background text-foreground", isAgenda && "bos-agenda-chrome")}>
      <a
        href="#demo-conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Ir para o conteúdo
      </a>
      <div className="app-content min-w-0">
        <DemoHeader onProfile={() => setProfileOpen(true)} />
        {!hideBanners ? (
          <div className="border-b border-border bg-brand-50/40 px-3 py-2 sm:px-4 lg:px-8">
            <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
              Demonstração com dados fictícios. Você pode cadastrar, agendar e alterar tudo nesta sessão —
              nada é gravado em clínicas reais.
            </p>
          </div>
        ) : null}
        <main
          id="demo-conteudo"
          className={cn(
            "w-full min-w-0 overflow-x-clip",
            edgeToEdge ? "p-0" : "p-3 sm:p-4 lg:px-5 lg:py-4",
          )}
        >
          {children}
        </main>
      </div>
      {hideBanners ? null : <DemoCtaBar />}
      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </div>
  );
}
