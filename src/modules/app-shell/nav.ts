import type { FeatureKey } from "@prisma/client";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BrainCircuit,
  CalendarDays,
  ClipboardList,
  FileBarChart,
  FileText,
  LayoutDashboard,
  MessageCircle,
  Package,
  Settings,
  Smile,
  Users,
  Wallet,
} from "lucide-react";
import type { Permission } from "@/shared/lib/rbac";

export type AppNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  permission: Permission;
  feature?: FeatureKey;
  title: string;
  ignoreFeatureFlag?: boolean;
  /** Indicador visual (ex.: Central de Inteligência). */
  highlightDot?: boolean;
};

/** Sidebar principal — exatamente 7 módulos Nivora. */
export const NIVORA_PRIMARY_NAV: AppNavItem[] = [
  {
    href: "/app",
    label: "Dashboard",
    title: "Dashboard",
    icon: LayoutDashboard,
    permission: "dashboard:view",
  },
  {
    href: "/app/agenda",
    label: "Agenda",
    title: "Agenda",
    icon: CalendarDays,
    permission: "agenda:view",
    feature: "agenda",
  },
  {
    href: "/app/patients",
    label: "Pacientes",
    title: "Pacientes",
    icon: Users,
    permission: "patients:view",
    feature: "patients",
  },
  {
    href: "/app/intelligence",
    label: "Central de Inteligência",
    title: "Central de Inteligência",
    icon: BrainCircuit,
    permission: "dashboard:view",
    highlightDot: true,
  },
  {
    href: "/app/finance",
    label: "Financeiro",
    title: "Financeiro",
    icon: Wallet,
    permission: "finance:view",
    feature: "finance",
  },
  {
    href: "/app/reports",
    label: "Relatórios",
    title: "Relatórios",
    icon: FileBarChart,
    permission: "reports:view",
    feature: "reports",
    ignoreFeatureFlag: true,
  },
  {
    href: "/app/settings",
    label: "Configurações",
    title: "Configurações",
    icon: Settings,
    permission: "settings:view",
  },
];

/** Rotas reais fora da sidebar — acessíveis via busca (⌘K) e contexto do paciente. */
export const APP_NAV_CONTEXT: AppNavItem[] = [
  {
    href: "/app/budgets",
    label: "Orçamentos",
    title: "Orçamentos",
    icon: ClipboardList,
    permission: "budgets:view",
    feature: "budgets",
  },
  {
    href: "/app/odontogram",
    label: "Odontograma",
    title: "Odontograma",
    icon: Smile,
    permission: "odontogram:view",
    feature: "odontogram",
  },
  {
    href: "/app/clinical-records",
    label: "Prontuário clínico",
    title: "Prontuário clínico",
    icon: FileText,
    permission: "clinical_records:view",
    feature: "clinical_records",
  },
  {
    href: "/app/treatment-plans",
    label: "Tratamentos",
    title: "Tratamentos",
    icon: Activity,
    permission: "treatment_plans:view",
    feature: "treatments",
  },
  {
    href: "/app/communications",
    label: "Comunicações",
    title: "Comunicações",
    icon: MessageCircle,
    permission: "patients:view",
    feature: "patients",
  },
  {
    href: "/app/inventory",
    label: "Estoque",
    title: "Estoque",
    icon: Package,
    permission: "settings:view",
    feature: "inventory",
  },
];

/** @deprecated Agrupamento legado — preferir `NIVORA_PRIMARY_NAV`. */
export type AppNavGroup = {
  id: string;
  label: string;
  items: AppNavItem[];
};

export const APP_NAV_GROUPS: AppNavGroup[] = [
  { id: "nivora", label: "Nivora", items: NIVORA_PRIMARY_NAV },
  { id: "contexto", label: "Contexto", items: APP_NAV_CONTEXT },
];

export const APP_NAV_ITEMS: AppNavItem[] = [...NIVORA_PRIMARY_NAV, ...APP_NAV_CONTEXT];

export function resolvePageTitle(pathname: string): string {
  if (pathname.startsWith("/app/profile")) return "Perfil";
  if (pathname.startsWith("/app/patients/")) return "Paciente";
  const exact = APP_NAV_ITEMS.find((item) => item.href === pathname);
  if (exact) return exact.title;
  const nested = APP_NAV_ITEMS.find(
    (item) => item.href !== "/app" && pathname.startsWith(item.href),
  );
  return nested?.title ?? "Dashboard";
}
