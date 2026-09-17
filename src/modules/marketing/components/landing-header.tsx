"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";

const LINKS = [
  { href: "#recursos", label: "Recursos" },
  { href: "#como-funciona", label: "Como funciona" },
  { href: "#planos", label: "Planos" },
  { href: "#plataforma", label: "Plataforma" },
];

export function LandingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center" aria-label="BusinessOS Odonto">
          <Image
            src="/brand/businessos-odonto-logo.png"
            alt="BusinessOS Odonto"
            width={797}
            height={163}
            sizes="160px"
            priority
            className="h-8 w-auto"
          />
        </Link>

        <nav className="ml-auto hidden items-center gap-0.5 lg:flex" aria-label="Seções da página">
          {LINKS.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:ml-3 lg:flex">
          <Button asChild variant="outline">
            <Link href="/demonstracao">Demonstração</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/login">Entrar</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Começar agora</Link>
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="landing-menu"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          className="ml-auto grid size-11 place-items-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <div
        id="landing-menu"
        className={cn(
          "overflow-hidden bg-background transition-[max-height] duration-200 ease-out motion-reduce:transition-none lg:hidden",
          open ? "max-h-[36rem] border-t border-border" : "max-h-0",
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <nav
          className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6"
          aria-label="Menu mobile"
        >
            {LINKS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2">
              <Button asChild variant="outline" size="lg">
                <Link href="/demonstracao" onClick={() => setOpen(false)}>
                  Demonstração
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/login" onClick={() => setOpen(false)}>
                  Entrar
                </Link>
              </Button>
              <Button asChild size="lg">
                <Link href="/register" onClick={() => setOpen(false)}>
                  Começar agora
                </Link>
              </Button>
            </div>
          </nav>
      </div>
    </header>
  );
}
