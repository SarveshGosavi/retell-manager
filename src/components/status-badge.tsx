import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  completed: "bg-[color:var(--success)]/15 text-[color:var(--success)] border-[color:var(--success)]/20",
  active: "bg-[color:var(--success)]/15 text-[color:var(--success)] border-[color:var(--success)]/20",
  ready: "bg-[color:var(--success)]/15 text-[color:var(--success)] border-[color:var(--success)]/20",
  failed: "bg-destructive/15 text-destructive border-destructive/20",
  error: "bg-destructive/15 text-destructive border-destructive/20",
  "in-progress": "bg-primary/15 text-primary border-primary/20",
  processing: "bg-[color:var(--warning)]/15 text-[color:var(--warning)] border-[color:var(--warning)]/20",
  inactive: "bg-white/5 text-muted-foreground border-white/10",
  registered: "bg-white/5 text-muted-foreground border-white/10",
  inbound: "bg-primary/15 text-primary border-primary/20",
  outbound: "bg-white/5 text-muted-foreground border-white/10",
};

export function StatusBadge({ status }: { status: string | undefined | null }) {
  const safeStatus = status ?? "unknown";
  const cls = styles[safeStatus] ?? "bg-white/5 text-muted-foreground border-white/10";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize",
        cls,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {safeStatus.replace(/-/g, " ")}
    </span>
  );
}
