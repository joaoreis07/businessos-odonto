import Link from "next/link";
import { requirePlatformAdmin } from "@/shared/lib/session";

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  await requirePlatformAdmin();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-sidebar px-3 py-3 text-sidebar-foreground sm:px-4">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold tracking-tight text-white">
            Administração da plataforma
          </p>
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <Link href="/platform" className="min-h-11 inline-flex items-center text-white/80 hover:text-white">
              Visão geral
            </Link>
            <Link href="/app" className="min-h-11 inline-flex items-center text-white/80 hover:text-white">
              Voltar à clínica
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl min-w-0 p-3 sm:p-4 lg:p-8">{children}</main>
    </div>
  );
}
