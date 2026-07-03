import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, PhoneCall, Search } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCalls } from "@/hooks/use-retell";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/call-history")({
  component: CallHistoryPage,
});

function fmtDuration(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
}

function CallHistoryPage() {
  const { data: calls, isLoading } = useCalls();
  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const perPage = 10;

  const filtered = useMemo(() => {
    return (calls ?? []).filter((c) =>
      q === "" ||
      (c.call_id ?? "").includes(q) ||
      (c.agent_name ?? "").toLowerCase().includes(q.toLowerCase()) ||
      (c.from_number ?? "").includes(q) ||
      (c.to_number ?? "").includes(q),
    );
  }, [calls, q]);

  const paginated = filtered.slice(page * perPage, (page + 1) * perPage);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader title="Call History" description="Browse, search, and inspect every call your agents have taken." />

      <div className="glass mb-4 flex flex-col gap-3 rounded-xl p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by call ID, agent, or number..." value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} className="pl-9" />
        </div>
        <Input type="date" className="md:w-44" />
        <Input type="date" className="md:w-44" />
      </div>

      {isLoading ? (
        <div className="glass rounded-xl p-4"><Skeleton className="h-64 w-full" /></div>
      ) : (
        <div className="glass overflow-hidden rounded-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="w-8 px-2 py-3" />
                  <th className="px-4 py-3 font-medium">Call ID</th>
                  <th className="px-4 py-3 font-medium">Agent</th>
                  <th className="px-4 py-3 font-medium">Direction</th>
                  <th className="px-4 py-3 font-medium">From</th>
                  <th className="px-4 py-3 font-medium">To</th>
                  <th className="px-4 py-3 font-medium">Duration</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Cost</th>
                  <th className="px-4 py-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-4 py-12 text-center">
                      <PhoneCall className="mx-auto h-8 w-8 text-muted-foreground" />
                      <p className="mt-2 text-sm text-muted-foreground">No calls found.</p>
                    </td>
                  </tr>
                )}
                {paginated.map((c) => {
                  const isOpen = expanded === c.call_id;
                  return (
                    <>
                      <tr
                        key={c.call_id}
                        onClick={() => setExpanded(isOpen ? null : c.call_id)}
                        className={cn("cursor-pointer border-b border-white/5 transition-colors hover:bg-white/[0.02]", isOpen && "bg-white/[0.03]")}
                      >
                        <td className="px-2 py-3 text-muted-foreground">{isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</td>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{(c.call_id ?? "").slice(0, 14)}…</td>
                        <td className="px-4 py-3 font-medium">{c.agent_name ?? "—"}</td>
                        <td className="px-4 py-3"><StatusBadge status={c.direction} /></td>
                        <td className="px-4 py-3 font-mono text-xs">{c.from_number ?? "—"}</td>
                        <td className="px-4 py-3 font-mono text-xs">{c.to_number ?? "—"}</td>
                        <td className="px-4 py-3 tabular-nums">{fmtDuration(c.duration_ms ?? 0)}</td>
                        <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                        <td className="px-4 py-3 tabular-nums">${((c.cost_cents ?? 0) / 100).toFixed(2)}</td>
                        <td className="px-4 py-3 text-muted-foreground">{c.start_timestamp ? new Date(c.start_timestamp).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                      </tr>
                      {isOpen && (
                        <tr key={c.call_id + "-detail"} className="border-b border-white/5 bg-black/20">
                          <td />
                          <td colSpan={9} className="px-4 py-4">
                            <div className="grid gap-4 md:grid-cols-2">
                              <div>
                                <div className="text-xs uppercase tracking-wider text-muted-foreground">Transcript preview</div>
                                <pre className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg border border-white/5 bg-white/[0.02] p-3 font-mono text-xs">{c.transcript}</pre>
                              </div>
                              <div className="space-y-3">
                                <div>
                                  <div className="text-xs uppercase tracking-wider text-muted-foreground">Recording</div>
                                  <div className="mt-2 rounded-lg border border-white/5 bg-white/[0.02] p-3 text-xs text-muted-foreground">
                                    <audio controls className="w-full">
                                      <source src={c.recording_url ?? ""} />
                                    </audio>
                                  </div>
                                </div>
                                <div>
                                  <div className="text-xs uppercase tracking-wider text-muted-foreground">Disconnection reason</div>
                                  <div className="mt-2 font-mono text-sm">{c.disconnection_reason}</div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-white/5 px-4 py-3 text-sm">
            <span className="text-muted-foreground">Page {page + 1} of {totalPages}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <Button size="sm" variant="secondary" disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
