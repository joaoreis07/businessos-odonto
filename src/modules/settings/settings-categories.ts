import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CalendarDays,
  ClipboardList,
  CreditCard,
  Link2,
  Package,
  ShieldCheck,
  Stethoscope,
  Users,
  Wallet,
} from "lucide-react";

/** Abas de Configurações — ordem alinhada às referências Nivora (Imagens 7 e 8). */
export const SETTINGS_CATEGORIES = [
  { id: "geral", label: "Geral", icon: Building2 },
  { id: "clinica", label: "Clínica", icon: Building2 },
  { id: "agenda", label: "Agenda", icon: CalendarDays },
  { id: "procedimentos", label: "Procedimentos", icon: Stethoscope },
  { id: "orcamentos", label: "Orçamentos", icon: ClipboardList },
  { id: "financeiro", label: "Financeiro", icon: CreditCard },
  { id: "equipe", label: "Equipe", icon: Users },
  { id: "estoque", label: "Estoque", icon: Package },
  { id: "integracoes", label: "Integrações", icon: Link2 },
  { id: "usuarios-permissoes", label: "Usuários e permissões", icon: ShieldCheck },
  { id: "seguranca", label: "Segurança", icon: ShieldCheck },
  { id: "planos", label: "Planos", icon: Wallet },
] as const;

export type SettingsCategoryId = (typeof SETTINGS_CATEGORIES)[number]["id"];

export type SettingsCategory = {
  id: SettingsCategoryId;
  label: string;
  icon: LucideIcon;
};
