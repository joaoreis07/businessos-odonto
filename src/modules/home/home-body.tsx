"use client";

import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import { CalendarCardIcon, FinanceCardIcon, PatientCardIcon } from "@/ui/icons";
import { EmptyState } from "@/ui";
import type { HomeShortcut, HomeShortcutKey } from "./home-shortcuts";

const ICONS: Record<HomeShortcutKey, ComponentType<SVGProps<SVGSVGElement>>> = {
  agenda: CalendarCardIcon,
  patients: PatientCardIcon,
  finance: FinanceCardIcon,
};

/** Corpo da Home (S01), compartilhado por `/demonstracao` e `/app`. */
export function HomeBody({ userName, shortcuts }: { userName: string | null; shortcuts: readonly HomeShortcut[] }) {
  const raw = userName?.trim() ?? "";
  const name =
    raw.length > 0
      ? raw
          .toLowerCase()
          .split(/\s+/)
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(" ")
      : "";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  return (
    <div className="min-h-[calc(100dvh-var(--nivora-header-height))] bg-[var(--nivora-page)] px-4 py-6 sm:px-6 lg:py-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-[1.75rem]">
            Olá{name ? `, ${name}` : ""} <span aria-hidden>👋</span>
          </h1>
          <p className="text-sm text-muted-foreground">{greeting}. Atalhos para o dia a dia da clínica.</p>
        </header>
        {shortcuts.length === 0 ? (
          <EmptyState illustration="dados" title="Você não tem permissão para acessar este módulo" />
        ) : (
          <nav
            aria-label="Atalhos principais"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {shortcuts.map(({ key, href, label, description }) => {
              const Icon = ICONS[key];
              return (
                <Link
                  key={href}
                  href={href}
                  className="group flex min-h-[11.5rem] flex-col rounded-[var(--nivora-radius-card)] border border-[var(--nivora-border)] bg-white p-6 shadow-[var(--nivora-shadow-card)] transition hover:border-primary/20 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-7" strokeWidth={1.5} />
                  </span>
                  <span className="mt-5 text-lg font-semibold tracking-[-0.02em] text-foreground">
                    {label}
                  </span>
                  <span className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</span>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}
