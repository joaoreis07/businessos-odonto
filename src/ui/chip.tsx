import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/components/ui/utils";

const chipStyles = cva(
  "inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[8px] px-2.5 py-1 text-xs font-medium leading-none",
  {
    variants: {
      tone: {
        neutral: "status-neutral",
        success: "status-success",
        warning: "status-warning",
        danger: "status-danger",
        info: "status-info",
        primary: "bg-[var(--primary-tint)] text-primary",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export type ChipProps = ComponentProps<"span"> & VariantProps<typeof chipStyles>;

export function Chip({ className, tone, ...props }: ChipProps) {
  return <span data-slot="bos-chip" className={cn(chipStyles({ tone }), className)} {...props} />;
}
