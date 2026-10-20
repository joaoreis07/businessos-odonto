import { formatPhone } from "./patient.utils";

/** Contrato visual do cabeçalho da ficha (tela_6). */

export const PATIENT_CHART_COPY = {
  notFound: "Dados não encontrados.",
  forbidden: "Você não tem permissão para acessar este módulo",
  noPhone: "Não informado",
  retry: "Tentar novamente",
} as const;

export const PATIENT_CHART_TABS = [
  { value: "resumo", label: "Visão Geral" },
  { value: "orcamentos", label: "Orçamentos" },
  { value: "financeiro", label: "Financeiro" },
  { value: "fotos", label: "Fotos" },
  { value: "tratamentos", label: "Plano e Ficha Clínica" },
  { value: "especialidades", label: "Fichas Especialidades" },
  { value: "odontograma", label: "Odontograma" },
  { value: "anamnese", label: "Anamnese" },
  { value: "documentos", label: "Documentos" },
  { value: "exames", label: "Exames" },
  { value: "recibos", label: "Recibos" },
  { value: "agenda", label: "Agendamentos" },
] as const;

export type PatientChartTab = (typeof PATIENT_CHART_TABS)[number]["value"];

const TAB_ALIASES: Record<string, PatientChartTab> = {
  resumo: "resumo",
  cadastro: "resumo",
  "visao-geral": "resumo",
  orcamentos: "orcamentos",
  financeiro: "financeiro",
  fotos: "fotos",
  tratamentos: "tratamentos",
  plano: "tratamentos",
  especialidades: "especialidades",
  odontograma: "odontograma",
  anamnese: "anamnese",
  documentos: "documentos",
  exames: "exames",
  recibos: "recibos",
  agenda: "agenda",
  agendamentos: "agenda",
  anotacoes: "resumo",
  historico: "resumo",
};

export function resolveChartTab(raw: string | null): PatientChartTab {
  if (!raw) return "resumo";
  return TAB_ALIASES[raw] ?? "resumo";
}

const NAME_PARTICLES = new Set(["DE", "DA", "DO", "DAS", "DOS", "E"]);

/** Primeira e última palavra relevante. "DE" não vira inicial. */
export function chartInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0 && !NAME_PARTICLES.has(part.toLocaleUpperCase("pt-BR")));
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toLocaleUpperCase("pt-BR");
}

export function chartPhoneLabel(phone: string | null | undefined): string {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (!digits) return PATIENT_CHART_COPY.noPhone;
  const local = digits.startsWith("55") && digits.length > 11 ? digits.slice(2) : digits;
  return `+55 ${formatPhone(local)}`;
}

export function whatsappHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const withCountry = digits.startsWith("55") ? digits : `55${digits}`;
  return `https://wa.me/${withCountry}`;
}

export function namesMatchForDelete(typed: string, name: string): boolean {
  return typed.trim().toLocaleUpperCase("pt-BR") === name.trim().toLocaleUpperCase("pt-BR");
}

export const PATIENT_CHART_HEADER_ICONS = [
  { key: "delete", label: "Excluir", mode: "action" },
  { key: "block", label: "Inativar", mode: "action" },
  { key: "print", label: "Imprimir", mode: "action" },
  { key: "monitor", label: "Modo Tela do Paciente", mode: "soon" },
  { key: "globe", label: "Portal do paciente", mode: "soon" },
  { key: "link", label: "Copiar link", mode: "action" },
] as const;

export function chartIconTooltip(mode: "action" | "soon") {
  return mode === "soon" ? "Em breve" : undefined;
}

export const CHART_TAB_CLASS =
  "group inline-flex h-[52px] shrink-0 flex-none snap-start items-center rounded-none border-0 bg-transparent px-5 text-[18px] font-medium whitespace-nowrap text-[#555] shadow-none hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none";

export const CHART_TAB_LABEL_CLASS =
  "border-b-[3px] border-transparent py-3 group-data-[state=active]:border-primary";
