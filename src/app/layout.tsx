import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});
import { AppProviders } from "@/shared/components/providers";
import "./globals.css";

function metadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.AUTH_URL?.trim();
  try {
    if (raw) return new URL(raw);
  } catch {
    /* URL inválida no ambiente — fallback local. */
  }
  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: metadataBase(),
  title: {
    default: "BusinessOS Odonto",
    template: "%s · BusinessOS Odonto",
  },
  description:
    "Sistema de gestão para clínicas odontológicas: agenda, pacientes, odontograma, orçamentos e financeiro.",
  applicationName: "BusinessOS Odonto",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "BusinessOS Odonto",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${roboto.variable} ${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className="min-h-screen font-sans antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
