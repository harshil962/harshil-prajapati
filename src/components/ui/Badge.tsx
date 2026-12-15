import type { ReactNode } from "react";

type BadgeVariant = "default" | "accent" | "sky" | "prototype";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default:
    "border-white/10 bg-white/[0.04] text-slate-300",
  accent:
    "border-teal-400/25 bg-teal-400/10 text-teal-300",
  sky:
    "border-sky-400/25 bg-sky-400/10 text-sky-300",
  prototype:
    "border-amber-400/25 bg-amber-400/10 text-amber-300",
};

export function Badge({
  children,
  variant = "default",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-medium tracking-tight ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
