import type { ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-white shadow-xs hover:bg-primary-hover",
        soft: "bg-primary/10 text-primary hover:bg-primary/18",
        secondary: "bg-muted text-foreground hover:bg-border/70",
        outline: "border border-border bg-card text-foreground hover:bg-muted/70",
        ghost: "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
        dangerGhost: "text-muted-foreground hover:bg-destructive/10 hover:text-destructive",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Button({
  className,
  variant,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>) {
  return <button type={type} className={cn(buttonVariants({ variant }), className)} {...props} />;
}
