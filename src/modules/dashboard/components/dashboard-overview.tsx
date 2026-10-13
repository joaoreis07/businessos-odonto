"use client";

import Link from "next/link";
import { CalendarDays, Users, Wallet } from "lucide-react";

const SHORTCUTS = [
  {
    href: "/app/agenda",
    label: "Agenda",
    description: "Agende, remarque e crie alertas de retorno.",
    icon: CalendarDays,
    permission: "agenda" as const,
  },
  {
    href: "/app/patients",
    label: "Pacientes",
    description: "Acesse prontuários e detalhes dos tratamentos.",
    icon: Users,
    permission: "patients" as const,
  },
  {
    href: "/app/finance",
    label: "Financeiro",
    description: "Controle entradas e saídas da sua clínica.",
    icon: Wallet,
    permission: "finance" as const,
  },
];

export function DashboardOverview({
  userName,
  canViewAgenda,
  canViewPatients,
  canViewFinance,
}: {
  userName: string | null;
  canViewAgenda: boolean;
  canViewPatients: boolean;
  canViewFinance: boolean;
}) {
  const displayName = userName?.trim().toLocaleUpperCase("pt-BR") || "";
  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bom dia!";
    if (hour < 18) return "Boa tarde!";
    return "Boa noite!";
  })();
  const permissions = { agenda: canViewAgenda, patients: canViewPatients, finance: canViewFinance };

  return (
    <main className="-mx-3 -mt-3 flex min-h-[calc(100dvh-var(--app-header-height))] items-center justify-center bg-[#f3f3f3] px-5 py-12 sm:-mx-4 sm:-mt-4 lg:-mx-5 lg:-mt-3 lg:px-8">
      <div className="flex w-full max-w-[930px] flex-col items-center gap-14 pb-6">
        <h1 className="text-center text-[clamp(1.55rem,2.1vw,2.25rem)] leading-tight tracking-[-0.035em] text-[#111827]">
          <span className="font-semibold">Olá {displayName},</span>{" "}
          <span className="font-normal">{greeting}</span>
        </h1>

        <nav aria-label="Atalhos principais" className="grid w-full max-w-[930px] grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-[38px]">
          {SHORTCUTS.filter((shortcut) => permissions[shortcut.permission]).map(({ href, label, description, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex min-h-[220px] flex-col rounded-[18px] border border-black/[0.025] bg-white px-[30px] py-[30px] shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:min-h-[251px]"
            >
              <span className="grid size-[60px] place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-7" strokeWidth={1.7} />
              </span>
              <span className="mt-8 text-[21px] font-semibold tracking-[-0.025em] text-[#111827]">{label}</span>
              <span className="mt-3 max-w-[235px] text-[16px] leading-[1.5] text-[#667085]">{description}</span>
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
