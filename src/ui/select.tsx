import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/shared/components/ui/utils";
import { controlStyles } from "./input";

export type SelectProps = React.ComponentProps<"select"> & {
  invalid?: boolean;
  forceHover?: boolean;
};

/** Select nativo estilizado: acessível por teclado e com seletor nativo no celular. */
export function Select({ className, invalid, forceHover, children, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        data-slot="bos-select"
        data-hover={forceHover ? "true" : undefined}
        aria-invalid={invalid || undefined}
        className={cn(controlStyles, "appearance-none pr-9", className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
    </div>
  );
}
