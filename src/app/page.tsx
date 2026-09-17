import type { Metadata } from "next";
import { Landing } from "@/modules/marketing/components/landing";

const TITLE = "BusinessOS Odonto — Gestão para clínicas odontológicas";
const DESCRIPTION =
  "Centralize pacientes, agenda, odontograma, tratamentos, orçamentos e financeiro em uma única plataforma. Comece no plano Grátis, com até 100 pacientes.";

export const metadata: Metadata = {
  title: {
    absolute: TITLE,
  },
  description: DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "BusinessOS Odonto",
    images: [
      {
        url: "/brand/businessos-odonto-logo.png",
        width: 797,
        height: 163,
        alt: "BusinessOS Odonto",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/brand/businessos-odonto-logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  return <Landing />;
}
