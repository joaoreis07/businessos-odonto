"use client";

import Link from "next/link";
import { SquareUser } from "lucide-react";
import { CalendarGridIcon, SquareDollarIcon } from "@/shared/components/reference-icons";
import { useDemoStore } from "../store";

const SHORTCUTS = [
  { href: "/demonstracao/agenda", label: "Agenda", description: "Agende, remarque e crie alertas de retorno.", icon: CalendarGridIcon },
  { href: "/demonstracao/pacientes", label: "Pacientes", description: "Acesse prontuários e detalhes dos tratamentos.", icon: SquareUser },
  { href: "/demonstracao/financeiro", label: "Financeiro", description: "Controle entradas e saídas da sua clínica.", icon: SquareDollarIcon },
];

export function DemoDashboard() {
  const { userName } = useDemoStore();
  const name = userName?.trim().toLocaleUpperCase("pt-BR") || "";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bom dia!" : hour < 18 ? "Boa tarde!" : "Boa noite!";

  return (
    <main className="flex min-h-[calc(100dvh-var(--app-header-height))] items-center justify-center bg-[var(--home-bg)] px-5 py-12">
      <div className="relative left-px flex w-full max-w-[1249px] flex-col gap-[61px] pb-1.5">
        {/* Título alinhado à esquerda do contêiner; os cards ficam centralizados (tela_1.png). */}
        <h1 className="relative -top-px text-[clamp(1.75rem,2vw,2.386rem)] leading-[1.2] text-black">
          <span className="font-bold">Olá {name}, </span>
          <span className="font-normal">{greeting}</span>
        </h1>
        <nav aria-label="Atalhos principais" className="grid grid-cols-1 justify-center gap-5 sm:grid-cols-[repeat(3,284px)] sm:gap-[38px]">
          {SHORTCUTS.map(({ href, label, description, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex h-[250px] flex-col rounded-[18px] bg-white p-[30px] shadow-[0_2px_14px_rgba(20,30,50,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(20,30,50,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="grid size-[60px] shrink-0 place-items-center rounded-[14px] bg-[#fdf0e9] text-primary">
                <Icon className="size-9" strokeWidth={1.4} />
              </span>
              <span className="mt-[39px] text-[22px] font-bold leading-[26px] text-black">{label}</span>
              <span className="mt-[17px] max-w-[240px] text-[17.5px] leading-[26px] text-[#78716c]">{description}</span>
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
