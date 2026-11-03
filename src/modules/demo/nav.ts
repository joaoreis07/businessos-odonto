import type { LucideIcon } from "lucide-react";
import {
  BrainCircuit,
  CalendarDays,
  FileBarChart,
  LayoutDashboard,
  Settings,
  Users,
  Wallet,
} from "lucide-react";

export type DemoNavItem = {
  href: string;
  label: string;
  title: string;
  icon: LucideIcon;
  highlightDot?: boolean;
};

/** Sete módulos Nivora — alinhado a `NIVORA_PRIMARY_NAV`. */
export const DEMO_NAV_ITEMS: DemoNavItem[] = [
  { href: "/demonstracao", label: "Dashboard", title: "Dashboard", icon: LayoutDashboard },
  { href: "/demonstracao/agenda", label: "Agenda", title: "Agenda", icon: CalendarDays },
  { href: "/demonstracao/pacientes", label: "Pacientes", title: "Pacientes", icon: Users },
  {
    href: "/demonstracao/inteligencia",
    label: "Central de Inteligência",
    title: "Central de Inteligência",
    icon: BrainCircuit,
    highlightDot: true,
  },
  { href: "/demonstracao/financeiro", label: "Financeiro", title: "Financeiro", icon: Wallet },
  { href: "/demonstracao/relatorios", label: "Relatórios", title: "Relatórios", icon: FileBarChart },
  {
    href: "/demonstracao/configuracoes",
    label: "Configurações",
    title: "Configurações",
    icon: Settings,
  },
];

/** Rotas de contexto (fora da sidebar principal). */
export const DEMO_MODULE_ITEMS: DemoNavItem[] = [];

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
