import { createFileRoute, Link } from "@tanstack/react-router";
import { Bot, MoreHorizontal, Plus, Trash2, PhoneOutgoing, Settings2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAgents, useVoices } from "@/hooks/use-retell";
import { toast } from "sonner";

export const Route = createFileRoute("/agents/")({
  component: AgentsPage,
});

function AgentsPage() {
  const { data: agents, isLoading } = useAgents();
  const { data: voices } = useVoices();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Voice Agents"
        description="Configure and manage your AI voice agents."
        actions={
          <Button className="gap-1.5" onClick={() => toast.info("Agent creation coming soon")}>
            <Plus className="h-4 w-4" />
            Create Agent
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-xl" />)}
        </div>
      ) : agents && agents.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {agents.map((a) => {
            const voice = voices?.find((v) => v.voice_id === a.voice_id);
            return (
              <div
                key={a.agent_id}
                className="glass group relative overflow-hidden rounded-xl p-5 transition-all hover:-translate-y-0.5 hover:border-white/10 hover:shadow-[0_20px_60px_-30px_rgba(99,102,241,0.6)]"
              >
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/10 blur-2xl transition-opacity group-hover:opacity-100 opacity-40" />
                <div className="relative">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/5 bg-gradient-to-br from-primary/30 to-primary/5">
                        <Bot className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-foreground">{a.agent_name}</div>
                        <div className="mt-0.5"><StatusBadge status={a.status} /></div>
                      </div>
                    </div>
                    <button className="rounded-md p-1.5 text-muted-foreground hover:bg-white/5 hover:text-foreground">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>

                  <dl className="mt-4 space-y-2 text-sm">
                    <Row label="Voice" value={voice ? `${voice.voice_name}` : (a.voice_id ?? "—")} extra={voice?.provider} />
                    <Row label="LLM" value={a.llm_model ?? "—"} mono />
                    <Row label="Knowledge Base" value={a.knowledge_base_id ?? "None"} />
                    <Row label="Modified" value={a.last_modification_timestamp ? new Date(a.last_modification_timestamp).toLocaleDateString() : "—"} />
                  </dl>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button asChild size="sm" variant="secondary" className="flex-1 min-w-0">
                      <Link to="/agents/$id" params={{ id: a.agent_id }}>
                        <Settings2 className="h-3.5 w-3.5" /> Configure
                      </Link>
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => toast.success(`Calling ${a.agent_name}...`)}>
                      <PhoneOutgoing className="h-3.5 w-3.5" /> Test
                    </Button>
                    <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => toast.error("Delete flow not implemented")}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}

function Row({ label, value, extra, mono }: { label: string; value: string; extra?: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className={`min-w-0 truncate text-right ${mono ? "font-mono text-xs" : ""}`}>
        {value}
        {extra && <span className="ml-2 rounded-full border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-[10px] uppercase text-muted-foreground">{extra}</span>}
      </dd>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="glass mx-auto flex max-w-md flex-col items-center rounded-xl px-6 py-16 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-[color:var(--primary-glow)] text-primary-foreground shadow-[var(--shadow-glow)]">
        <Bot className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">No agents yet</h3>
      <p className="mt-1 text-sm text-muted-foreground">Create your first voice agent to get started.</p>
      <Button className="mt-6 gap-1.5"><Plus className="h-4 w-4" /> Create Agent</Button>
    </div>
  );
}
