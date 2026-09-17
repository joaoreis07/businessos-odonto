import { ArrowRight } from "lucide-react";

/**
 * Fluxo real do atendimento no BusinessOS Odonto.
 * Não é um módulo novo: descreve como as telas já existentes se encadeiam.
 */
const STEPS = [
  {
    title: "Paciente",
    body: "Cadastro e ficha com histórico, documentos, exames e anamnese.",
  },
  {
    title: "Agenda",
    body: "Consulta marcada no horário do profissional.",
  },
  {
    title: "Atendimento",
    body: "A consulta avança na agenda: agendado, em atendimento, finalizado.",
  },
  {
    title: "Odontograma",
    body: "Dentes e faces em notação FDI, na ficha do paciente.",
  },
  {
    title: "Tratamento",
    body: "Plano clínico com procedimentos, dentes e progresso.",
  },
  {
    title: "Orçamento",
    body: "Proposta a partir do que foi planejado, com aprovação por item.",
  },
  {
    title: "Financeiro",
    body: "Recebíveis, parcelas, pagamentos e recibos da clínica.",
  },
  {
    title: "Relatórios",
    body: "Indicadores de atendimento, pacientes e recebimentos.",
  },
];

export function ProductFlow() {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((step, index) => (
        <li key={step.title} className="surface-card relative min-w-0 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-primary">
              {String(index + 1).padStart(2, "0")}
            </span>
            {index < STEPS.length - 1 ? (
              <ArrowRight className="size-3.5 shrink-0 text-primary/45" aria-hidden />
            ) : null}
          </div>
          <h3 className="mt-2 text-sm font-semibold tracking-[-0.02em] text-foreground">
            {step.title}
          </h3>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
