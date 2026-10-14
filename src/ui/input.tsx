import * as React from "react";
import { cn } from "@/shared/components/ui/utils";

export const controlStyles =
  "h-10 w-full min-w-0 rounded-[10px] border border-[var(--border-strong)] bg-card px-3 text-sm text-foreground outline-none transition-colors placeholder:text-[#9a948f] hover:border-[#bdb9b4] data-[hover=true]:border-[#bdb9b4] focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 disabled:cursor-not-allowed disabled:bg-[var(--page-warm)] disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

export type TextInputProps = React.ComponentProps<"input"> & {
  /** Estado de erro: borda vermelha e `aria-invalid`. */
  invalid?: boolean;
  /** Força a aparência de hover (somente demonstração/teste). */
  forceHover?: boolean;
};

export function TextInput({ className, invalid, forceHover, type = "text", ...props }: TextInputProps) {
  return (
    <input
      type={type}
      data-slot="bos-input"
      data-hover={forceHover ? "true" : undefined}
      aria-invalid={invalid || undefined}
      className={cn(controlStyles, className)}
      {...props}
    />
  );
}

/** Rótulo + controle + dica/erro, com ligação por `id` e `aria-describedby`. */
export function Field({
  label,
  hint,
  error,
  required,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (control: { id: string; "aria-describedby"?: string; invalid: boolean }) => React.ReactNode;
}) {
  const id = React.useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-foreground">
        {label}
        {required ? <span className="ml-0.5 text-destructive" aria-hidden>*</span> : null}
      </label>
      {children({ id, "aria-describedby": message ? messageId : undefined, invalid: Boolean(error) })}
      {message ? (
        <p
          id={messageId}
          role={error ? "alert" : undefined}
          className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
