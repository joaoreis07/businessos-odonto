"use client";

import Link from "next/link";
import { Inbox } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  actionLabel,
  onAction,
  href,
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  href?: string;
}) {
  const showAction = Boolean(actionLabel && (onAction || href));

  return (
    <div className="flex min-h-[140px] flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card px-4 py-6 text-center">
      <span className="grid size-10 place-items-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <h3 className="mt-3 text-sm font-semibold tracking-[-0.02em] text-foreground">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>
      {showAction && href ? (
        <Button asChild size="sm" className="mt-4 min-h-10 sm:min-h-8">
          <Link href={href}>{actionLabel}</Link>
        </Button>
      ) : null}
      {showAction && !href && onAction ? (
        <Button type="button" size="sm" onClick={onAction} className="mt-4 min-h-10 sm:min-h-8">
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
