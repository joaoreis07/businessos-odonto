"use client";

import { cn } from "@/shared/lib/utils";
import { SETTINGS_CATEGORIES, type SettingsCategoryId } from "../settings-categories";

export function SettingsCategoryNav({
  active,
  onChange,
  hidePlanos = false,
  hideMembersAdmin = false,
}: {
  active: SettingsCategoryId;
  onChange: (id: SettingsCategoryId) => void;
  hidePlanos?: boolean;
  hideMembersAdmin?: boolean;
}) {
  const items = SETTINGS_CATEGORIES.filter((item) => {
    if (hidePlanos && item.id === "planos") return false;
    if (hideMembersAdmin && item.id === "usuarios-permissoes") return false;
    return true;
  });

  return (
    <nav className="surface-card min-w-0 rounded-[var(--nivora-radius-card)] p-1.5">
      <div className="flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
        {items.map((category) => {
          const Icon = category.icon;
          const isActive = active === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onChange(category.id)}
              className={cn(
                "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium transition",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-3.5 shrink-0" strokeWidth={1.75} />
              {category.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
