import { cn } from "@/lib/utils/cn";

export type BadgeTone = "neutral" | "accent" | "success" | "danger" | "warning";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-paper-soft text-ink-soft border-border",
  accent: "bg-accent-soft text-accent-hover border-transparent",
  success: "bg-success-soft text-success border-transparent",
  danger: "bg-danger-soft text-danger border-transparent",
  warning: "bg-warning-soft text-warning border-transparent",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-medium",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
