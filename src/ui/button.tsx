import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/shared/components/ui/utils";

// `data-hover="true"` reproduz o estado :hover (usado na página /demonstracao/ui e em testes visuais).
const buttonStyles = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground hover:bg-[var(--primary-hover)] data-[hover=true]:bg-[var(--primary-hover)]",
        secondary:
          "bg-[var(--primary-tint)] text-primary hover:bg-[#fbdcc9] data-[hover=true]:bg-[#fbdcc9]",
        outline:
          "border border-[var(--border-strong)] bg-card text-foreground hover:bg-[var(--page-warm)] data-[hover=true]:bg-[var(--page-warm)]",
        ghost: "text-foreground hover:bg-black/5 data-[hover=true]:bg-black/5",
        danger:
          "bg-destructive text-destructive-foreground hover:bg-[#b82727] data-[hover=true]:bg-[#b82727]",
      },
      size: {
        sm: "h-8 px-3 text-[13px] [&_svg]:size-4",
        md: "h-10 px-4 text-sm [&_svg]:size-[18px]",
        lg: "h-12 px-6 text-base [&_svg]:size-5",
        icon: "size-10 [&_svg]:size-[18px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonStyles> & {
    asChild?: boolean;
    /** Mostra spinner, bloqueia cliques e marca `aria-busy`. */
    loading?: boolean;
    /** Força a aparência de hover (somente demonstração/teste). */
    forceHover?: boolean;
  };

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  forceHover = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="bos-button"
      data-hover={forceHover ? "true" : undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={cn(buttonStyles({ variant, size }), className)}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {children}
        </>
      )}
    </Comp>
  );
}

export { buttonStyles };
