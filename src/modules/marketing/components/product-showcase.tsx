"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/shared/lib/utils";
import {
  AgendaScreen,
  BudgetsScreen,
  DashboardScreen,
  FinanceScreen,
  OdontogramScreen,
  PatientsScreen,
  TreatmentsScreen,
} from "./mockups";

/**
 * Showcase do produto — cada aba reproduz uma tela real do BusinessOS Odonto,
 * com os mesmos rótulos, colunas, status e tokens visuais da aplicação.
 */

const SCREENS = [
  {
    id: "painel",
    label: "Painel",
    title: "Painel",
    explanation:
      "A tela inicial da clínica: indicadores do dia, recebimentos recentes e a agenda de hoje.",
    benefit: "Comece o expediente com consultas, orçamentos e recebimentos no mesmo lugar.",
    render: () => <DashboardScreen />,
  },
  {
    id: "agenda",
    label: "Agenda",
    title: "Agenda",
    explanation:
      "Grade por horário e profissional, com visões de dia, semana, mês, timeline e lista.",
    benefit: "Organize a agenda da equipe sem planilha paralela.",
    render: () => <AgendaScreen />,
  },
  {
    id: "pacientes",
    label: "Pacientes",
    title: "Pacientes",
    explanation: "Busca por nome, CPF ou telefone, filtros e situação de cada paciente.",
    benefit: "Encontre o paciente e abra a ficha completa em um clique.",
    render: () => <PatientsScreen />,
  },
  {
    id: "odontograma",
    label: "Odontograma",
    title: "Odontograma",
    explanation: "Notação FDI, 16 dentes por arco e marcação por face clínica.",
    benefit: "Registre o clínico no mesmo padrão que a equipe usa no consultório.",
    render: () => <OdontogramScreen />,
  },
  {
    id: "tratamentos",
    label: "Tratamentos",
    title: "Tratamentos",
    explanation: "Planos clínicos com dentes, faces, progresso e status de cada procedimento.",
    benefit: "Acompanhe o que está pendente, em andamento e realizado.",
    render: () => <TreatmentsScreen />,
  },
  {
    id: "orcamentos",
    label: "Orçamentos",
    title: "Orçamentos",
    explanation: "Propostas por paciente, aprovação total ou parcial e valores consolidados.",
    benefit: "Monte a proposta a partir do plano e acompanhe a aprovação.",
    render: () => <BudgetsScreen />,
  },
  {
    id: "financeiro",
    label: "Financeiro",
    title: "Financeiro",
    explanation: "Recebíveis, parcelas, formas de pagamento e saldo em aberto da clínica.",
    benefit: "Veja o que foi recebido, o que está em aberto e emita o recibo.",
    render: () => <FinanceScreen />,
  },
] as const;

export function ProductShowcase() {
  const [active, setActive] = useState<(typeof SCREENS)[number]["id"]>(SCREENS[0].id);
  const current = SCREENS.find((screen) => screen.id === active) ?? SCREENS[0];
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = useId();

  function activate(index: number) {
    const screen = SCREENS[index];
    if (!screen) return;
    setActive(screen.id);
    tabRefs.current[index]?.focus();
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      activate((index + 1) % SCREENS.length);
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      activate((index - 1 + SCREENS.length) % SCREENS.length);
    }
    if (event.key === "Home") {
      event.preventDefault();
      activate(0);
    }
    if (event.key === "End") {
      event.preventDefault();
      activate(SCREENS.length - 1);
    }
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label="Telas do BusinessOS Odonto"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:justify-center sm:px-0"
      >
        {SCREENS.map(({ id, label }, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${baseId}-tab-${id}`}
            aria-selected={id === active}
            aria-controls={`${baseId}-panel-${id}`}
            tabIndex={id === active ? 0 : -1}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            onClick={() => setActive(id)}
            onKeyDown={(event) => onTabKeyDown(event, index)}
            className={cn(
              "min-h-11 shrink-0 rounded-lg border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              id === active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-border-strong hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        id={`${baseId}-panel-${current.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${current.id}`}
        className="mt-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <h3 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
            {current.title}
          </h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{current.explanation}</p>
        </div>

        <div className="mt-6">{current.render()}</div>

        <p className="mt-4 text-center text-sm font-medium leading-6 text-foreground">
          {current.benefit}
        </p>
      </div>
    </div>
  );
}
