import type { Metadata } from "next";
import { DemoShell } from "@/modules/demo/components/demo-shell";

export const metadata: Metadata = {
  title: "Demonstração",
  description:
    "Conheça o BusinessOS Odonto em uma demonstração pública com dados fictícios: painel, agenda, pacientes, odontograma, tratamentos, orçamentos e financeiro.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DemonstracaoLayout({ children }: { children: React.ReactNode }) {
  return <DemoShell>{children}</DemoShell>;
}
