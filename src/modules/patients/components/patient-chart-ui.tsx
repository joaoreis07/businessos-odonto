"use client";

import type { ReactNode } from "react";
import { EmptyState } from "@/ui";
import type { IllustrationKind } from "@/ui/illustrations";
import { cn } from "@/shared/lib/utils";

/** Cartão branco padrão das abas do prontuário (raio ≈14px, borda quente). */
export function PatientChartCard({
  title,
  icon,
  action,
  children,
  className,
}: {
  title: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-[14px] border border-[var(--card-border-warm)] bg-white px-5 py-5 shadow-[0_1px_0_rgba(0,0,0,0.04)]",
        className,
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {icon ? (
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--primary-tint)] text-primary">
              {icon}
            </span>
          ) : null}
          <h3 className="text-base font-bold tracking-[-0.02em] text-foreground">{title}</h3>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function PatientInfoRow({ label, value, tag }: { label: string; value: ReactNode; tag?: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-x-3 gap-y-0.5 border-b border-[var(--border)] py-2.5 last:border-0">
      <dt className="text-sm font-bold text-foreground">{label}</dt>
      <dd className="text-sm text-muted-foreground">
        <span className="inline-flex flex-wrap items-center gap-2">
          {value ?? "—"}
          {tag ? (
            <span className="inline-flex rounded-md bg-[#ececea] px-2 py-0.5 text-xs font-medium text-foreground">
              {tag}
            </span>
          ) : null}
        </span>
      </dd>
    </div>
  );
}

export function PatientSegmented({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div
      className="mb-4 flex flex-wrap gap-1 rounded-lg bg-[#f4f4f2] p-1"
      role="tablist"
      aria-label="Seções de informações"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={cn(
              "min-h-9 flex-1 rounded-md px-3 text-sm font-medium transition-colors",
              active ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function PatientSummaryPanel({
  illustration,
  title,
  emptyTitle,
  description,
  actionLabel,
  onAction,
  filled,
}: {
  illustration: IllustrationKind;
  title: string;
  emptyTitle: string;
  description: string;
  actionLabel: string;
  onAction?: () => void;
  filled?: ReactNode;
}) {
  return (
    <PatientChartCard title={title}>
      {filled ? (
        filled
      ) : (
        <div className="rounded-[12px] bg-[#f4f4f2] px-4 py-6">
          <EmptyState
            illustration={illustration}
            title={emptyTitle}
            description={description}
            action={
              onAction ? (
                <button
                  type="button"
                  className="text-sm font-bold text-primary hover:underline"
                  onClick={onAction}
                >
                  {actionLabel}
                </button>
              ) : undefined
            }
          />
        </div>
      )}
    </PatientChartCard>
  );
}
