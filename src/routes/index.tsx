import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Mic2, PhoneCall, Plus, Users, Zap } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAgents, useCalls, useKnowledgeBases } from "@/hooks/use-retell";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function formatDuration(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function Dashboard() {
  const { data: agents, isLoading: agentsLoading } = useAgents();
  const { data: calls, isLoading: callsLoading } = useCalls();
  const { data: kbs } = useKnowledgeBases();

  const today = new Date().setHours(0, 0, 0, 0);
  const callsToday = (calls ?? []).filter((c) => c.start_timestamp >= today).length;
  const activeCalls = (calls ?? []).filter((c) => c.status === "in-progress").length;
  const recentCalls = (calls ?? []).slice(0, 10);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Dashboard"
        description="An overview of your voice agents, calls, and knowledge bases."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {agentsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
        ) : (
          <>
            <StatCard label="Total Agents" value={agents?.length ?? 0} icon={Users} trend={{ direction: "up", value: "+12%" }} />
            <StatCard label="Active Calls" value={activeCalls} icon={PhoneCall} accent="success" trend={{ direction: "up", value: "+3" }} />
            <StatCard label="Calls Today" value={callsToday} icon={Zap} accent="warning" trend={{ direction: "up", value: "+18%" }} />
            <StatCard label="Knowledge Bases" value={kbs?.length ?? 0} icon={BookOpen} trend={{ direction: "down", value: "-1" }} />
          </>
        )}
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Recent calls</h2>
            <p className="text-sm text-muted-foreground">Latest activity across all agents</p>
          </div>
          <Link to="/call-history" className="text-sm font-medium text-primary hover:text-[color:var(--primary-glow)]">
            View all →
          </Link>
        </div>

        <div className="glass overflow-hidden rounded-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Call ID</th>
                  <th className="px-4 py-3 font-medium">Agent</th>
                  <th className="px-4 py-3 font-medium">Number</th>
                  <th className="px-4 py-3 font-medium">Duration</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {callsLoading
                  ? Array.from({ length: 6 }).map((_, i) => (
                      <tr key={i} className="border-b border-white/5">
                        {Array.from({ length: 6 }).map((_, j) => (
                          <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                        ))}
                      </tr>
                    ))
                  : recentCalls.map((c) => (
                      <tr key={c.call_id} className="border-b border-white/5 transition-colors last:border-0 hover:bg-white/[0.02]">
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{(c.call_id ?? "").slice(0, 14)}…</td>
                        <td className="px-4 py-3 font-medium">{c.agent_name ?? "—"}</td>
                        <td className="px-4 py-3 font-mono text-xs">{c.direction === "inbound" ? (c.from_number ?? "—") : (c.to_number ?? "—")}</td>
                        <td className="px-4 py-3 tabular-nums">{formatDuration(c.duration_ms ?? 0)}</td>
                        <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                        <td className="px-4 py-3 text-muted-foreground">{c.start_timestamp ? formatTime(c.start_timestamp) : "—"}</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Quick actions</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <QuickAction to="/agents" icon={Plus} title="Create New Agent" desc="Design a voice agent from scratch." />
          <QuickAction to="/knowledge-base" icon={BookOpen} title="Upload Knowledge Base" desc="Give your agents context and expertise." />
          <QuickAction to="/voices" icon={Mic2} title="Browse Voices" desc="Explore ElevenLabs, Cartesia, OpenAI and more." />
        </div>
      </section>
    </div>
  );
}

function QuickAction({ to, icon: Icon, title, desc }: { to: string; icon: typeof Plus; title: string; desc: string }) {
  return (
    <Link
      to={to}
      className="glass group relative flex items-start gap-4 overflow-hidden rounded-xl p-5 transition-all hover:-translate-y-0.5 hover:border-white/10"
    >
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary to-[color:var(--primary-glow)] text-primary-foreground shadow-[var(--shadow-glow)] transition-transform group-hover:scale-110">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <div className="font-semibold text-foreground">{title}</div>
        <div className="mt-1 text-sm text-muted-foreground">{desc}</div>
      </div>
    </Link>
  );
}
