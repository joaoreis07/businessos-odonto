"use client";

import Link from "next/link";
import { CalendarDays, Users, Wallet } from "lucide-react";
import { useDemoStore } from "../store";

const SHORTCUTS = [
  { href: "/demonstracao/agenda", label: "Agenda", description: "Agende, remarque e crie alertas de retorno.", icon: CalendarDays },
  { href: "/demonstracao/pacientes", label: "Pacientes", description: "Acesse prontuários e detalhes dos tratamentos.", icon: Users },
  { href: "/demonstracao/financeiro", label: "Financeiro", description: "Controle entradas e saídas da sua clínica.", icon: Wallet },
];

export function DemoDashboard() {
  const { userName } = useDemoStore();
  const name = userName?.trim().toLocaleUpperCase("pt-BR") || "";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bom dia!" : hour < 18 ? "Boa tarde!" : "Boa noite!";

  return (
    <main className="flex min-h-[calc(100dvh-var(--app-header-height))] items-center justify-center bg-[var(--home-bg)] px-5 py-12">
      <div className="flex w-full max-w-[930px] flex-col items-center gap-14 pb-6">
        <h1 className="max-w-[920px] text-center text-[clamp(1.75rem,2.2vw,2.375rem)] leading-tight tracking-[-0.02em] text-[#111]">
          <span className="font-bold">Olá {name}, </span>
          <span className="font-normal">{greeting}</span>
        </h1>
        <nav aria-label="Atalhos principais" className="grid w-full max-w-[900px] grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6">
          {SHORTCUTS.map(({ href, label, description, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex min-h-[250px] flex-col rounded-[20px] bg-white px-7 py-7 shadow-[0_2px_14px_rgba(20,30,50,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(20,30,50,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="grid size-[60px] place-items-center rounded-xl bg-[var(--primary-tint)] text-primary">
                <Icon className="size-7" strokeWidth={1.8} />
              </span>
              <span className="mt-7 text-2xl font-bold tracking-[-0.02em] text-[#111]">{label}</span>
              <span className="mt-3 max-w-[235px] text-lg leading-snug text-[#5c5c5c]">{description}</span>
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
