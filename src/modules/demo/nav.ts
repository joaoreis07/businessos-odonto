import type { LucideIcon } from "lucide-react";
import {
  CalendarDays,
  FileBarChart,
  FileText,
  LayoutDashboard,
  MessageCircle,
  Settings,
  Smile,
  Stethoscope,
  Users,
  Wallet,
} from "lucide-react";

export type DemoNavItem = {
  href: string;
  label: string;
  title: string;
  icon: LucideIcon;
};

/** Mesmos itens e ordem do menu principal (`APP_NAV_GROUPS`). */
export const DEMO_NAV_ITEMS: DemoNavItem[] = [
  { href: "/demonstracao", label: "Painel", title: "Painel", icon: LayoutDashboard },
  { href: "/demonstracao/agenda", label: "Agenda", title: "Agenda", icon: CalendarDays },
  { href: "/demonstracao/pacientes", label: "Pacientes", title: "Pacientes", icon: Users },
  { href: "/demonstracao/relatorios", label: "Relatórios", title: "Relatórios", icon: FileBarChart },
  {
    href: "/demonstracao/comunicacoes",
    label: "Comunicações",
    title: "Comunicações",
    icon: MessageCircle,
  },
  {
    href: "/demonstracao/configuracoes",
    label: "Configurações",
    title: "Configurações",
    icon: Settings,
  },
];

/** Rotas clínicas que existem no produto, mas não no menu principal. */
export const DEMO_MODULE_ITEMS: DemoNavItem[] = [
  {
    href: "/demonstracao/odontograma",
    label: "Odontograma",
    title: "Odontograma",
    icon: Smile,
  },
  {
    href: "/demonstracao/tratamentos",
    label: "Tratamentos",
    title: "Tratamentos",
    icon: Stethoscope,
  },
  {
    href: "/demonstracao/orcamentos",
    label: "Orçamentos",
    title: "Orçamentos",
    icon: FileText,
  },
  {
    href: "/demonstracao/financeiro",
    label: "Financeiro",
    title: "Financeiro",
    icon: Wallet,
  },
];

export function isDemoNavActive(pathname: string, href: string) {
  if (href === "/demonstracao") return pathname === "/demonstracao";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function resolveDemoTitle(pathname: string) {
  if (pathname.startsWith("/demonstracao/pacientes/")) return "Paciente";
  const exact = [...DEMO_NAV_ITEMS, ...DEMO_MODULE_ITEMS].find((item) => item.href === pathname);
  if (exact) return exact.title;
  const nested = DEMO_NAV_ITEMS.find(
    (item) => item.href !== "/demonstracao" && pathname.startsWith(item.href),
  );
  return nested?.title ?? "Demonstração";
}
