import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  accent = "primary",
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { direction: "up" | "down"; value: string };
  accent?: "primary" | "success" | "warning";
}) {
  const accentClass =
    accent === "success"
      ? "from-[color:var(--success)]/20 to-transparent text-[color:var(--success)]"
      : accent === "warning"
        ? "from-[color:var(--warning)]/20 to-transparent text-[color:var(--warning)]"
        : "from-primary/20 to-transparent text-primary";

  return (
    <div className="group glass relative overflow-hidden rounded-xl p-5 transition-all hover:-translate-y-0.5 hover:border-white/10 hover:shadow-[0_20px_60px_-30px_rgba(99,102,241,0.6)]">
      <div className={cn("absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br opacity-40 blur-2xl transition-opacity group-hover:opacity-70", accentClass)} />
      <div className="relative flex items-start justify-between">
        <div className="min-w-0">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="mt-2 text-3xl font-semibold tracking-tight text-foreground">{value}</div>
          {trend && (
            <div className={cn("mt-2 inline-flex items-center gap-1 text-xs font-medium", trend.direction === "up" ? "text-[color:var(--success)]" : "text-destructive")}>
              {trend.direction === "up" ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {trend.value}
            </div>
          )}
        </div>
        <div className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/5 bg-white/[0.03]", accent === "success" ? "text-[color:var(--success)]" : accent === "warning" ? "text-[color:var(--warning)]" : "text-primary")}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
