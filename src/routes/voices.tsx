import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Mic2, Play, Search, User } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useVoices } from "@/hooks/use-retell";
import type { VoiceProvider } from "@/lib/retell-types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/voices")({
  component: VoicesPage,
});

const providerColors: Record<VoiceProvider, string> = {
  elevenlabs: "bg-[oklch(0.68_0.2_340)]/15 text-[oklch(0.78_0.2_340)] border-[oklch(0.68_0.2_340)]/20",
  cartesia: "bg-primary/15 text-primary border-primary/20",
  openai: "bg-[color:var(--success)]/15 text-[color:var(--success)] border-[color:var(--success)]/20",
  minimax: "bg-[color:var(--warning)]/15 text-[color:var(--warning)] border-[color:var(--warning)]/20",
  fish_audio: "bg-[oklch(0.7_0.18_210)]/15 text-[oklch(0.7_0.18_210)] border-[oklch(0.7_0.18_210)]/20",
  platform: "bg-white/5 text-muted-foreground border-white/10",
};

function VoicesPage() {
  const { data: voices, isLoading } = useVoices();
  const [q, setQ] = useState("");
  const [provider, setProvider] = useState("all");
  const [gender, setGender] = useState("all");
  const [accent, setAccent] = useState("all");
  const [playing, setPlaying] = useState<string | null>(null);

  const accents = useMemo(() => Array.from(new Set((voices ?? []).map((v) => v.accent).filter(Boolean))) as string[], [voices]);

  const filtered = (voices ?? []).filter(
    (v) =>
      (q === "" || v.voice_name.toLowerCase().includes(q.toLowerCase())) &&
      (provider === "all" || v.provider === provider) &&
      (gender === "all" || v.gender === gender) &&
      (accent === "all" || v.accent === accent),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader title="Voice Library" description="Preview and select from hundreds of voices across top providers." />

      <div className="glass mb-6 flex flex-col gap-3 rounded-xl p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search voices..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <Select value={provider} onValueChange={setProvider}>
          <SelectTrigger className="md:w-40"><SelectValue placeholder="Provider" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All providers</SelectItem>
            <SelectItem value="elevenlabs">ElevenLabs</SelectItem>
            <SelectItem value="cartesia">Cartesia</SelectItem>
            <SelectItem value="openai">OpenAI</SelectItem>
            <SelectItem value="minimax">Minimax</SelectItem>
            <SelectItem value="fish_audio">Fish Audio</SelectItem>
            <SelectItem value="platform">Platform</SelectItem>
          </SelectContent>
        </Select>
        <Select value={gender} onValueChange={setGender}>
          <SelectTrigger className="md:w-32"><SelectValue placeholder="Gender" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="male">Male</SelectItem>
            <SelectItem value="female">Female</SelectItem>
          </SelectContent>
        </Select>
        <Select value={accent} onValueChange={setAccent}>
          <SelectTrigger className="md:w-36"><SelectValue placeholder="Accent" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All accents</SelectItem>
            {accents.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((v) => {
            const isPlaying = playing === v.voice_id;
            return (
              <div key={v.voice_id} className="glass group relative overflow-hidden rounded-xl p-5 transition-all hover:-translate-y-0.5 hover:border-white/10">
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{v.voice_name}</div>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <User className="h-3 w-3" /> {v.gender}
                      {v.accent && <span>· {v.accent}</span>}
                    </div>
                  </div>
                  <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider", providerColors[v.provider] ?? "border-white/10 bg-white/5 text-muted-foreground")}>
                    {v.provider.replace(/_/g, " ")}
                  </span>
                </div>

                <button
                  onClick={() => { setPlaying(isPlaying ? null : v.voice_id); toast.info(`${isPlaying ? "Stopped" : "Playing"} ${v.voice_name}`); }}
                  className="mt-4 flex w-full items-center gap-3 rounded-lg border border-white/5 bg-white/[0.03] p-3 transition-colors hover:bg-white/[0.06]"
                >
                  <div className={cn("grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-primary to-[color:var(--primary-glow)] text-primary-foreground transition-transform", isPlaying && "animate-pulse")}>
                    <Play className="h-4 w-4" />
                  </div>
                  <div className="flex flex-1 items-center gap-0.5">
                    {Array.from({ length: 18 }).map((_, i) => (
                      <span
                        key={i}
                        className={cn(
                          "w-0.5 rounded-full bg-primary/60 transition-all",
                          isPlaying ? "animate-pulse" : "",
                        )}
                        style={{ height: `${8 + ((i * 7) % 16)}px`, animationDelay: `${i * 40}ms` }}
                      />
                    ))}
                  </div>
                </button>

                <Button size="sm" variant="secondary" className="mt-3 w-full" onClick={() => toast.success(`Voice ID copied: ${v.voice_id}`)}>
                  Use this voice
                </Button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass mx-auto flex max-w-md flex-col items-center rounded-xl px-6 py-16 text-center">
          <Mic2 className="h-10 w-10 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">No voices match your filters</h3>
        </div>
      )}
    </div>
  );
}
