import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  delta?: number;
  hint?: string;
  tone?: "primary" | "accent" | "warning" | "destructive";
  className?: string;
}

const tones = {
  primary: "bg-primary/12 text-primary",
  accent: "bg-accent/12 text-accent",
  warning: "bg-warning/18 text-warning",
  destructive: "bg-destructive/12 text-destructive",
};

export function KpiCard({
  label,
  value,
  icon: Icon,
  delta,
  hint,
  tone = "primary",
  className,
}: KpiCardProps) {
  const positive = (delta ?? 0) >= 0;
  return (
    <div className={cn("glass-card lift animate-rise p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", tones[tone])}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">{value}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        {delta !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold",
              positive ? "bg-success/15 text-success" : "bg-destructive/12 text-destructive",
            )}
          >
            {positive ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
            {Math.abs(delta).toFixed(1)}%
          </span>
        )}
        {hint && <span className="text-muted-foreground">{hint}</span>}
      </div>
    </div>
  );
}
