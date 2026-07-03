import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, BookOpen, Bot, Play, Save, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAgent, useKnowledgeBases, useVoices } from "@/hooks/use-retell";
import { ambientSoundOptions, availableLlmModels } from "@/lib/mock-data";
import type { Agent } from "@/lib/retell-types";

export const Route = createFileRoute("/agents/$id")({
  component: AgentConfigPage,
});

function AgentConfigPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const agent = useAgent(id);
  const { data: voices } = useVoices();
  const { data: kbs } = useKnowledgeBases();
  const [draft, setDraft] = useState<Agent | null>(null);

  useEffect(() => {
    if (agent) setDraft(agent);
  }, [agent]);

  const voice = useMemo(() => voices?.find((v) => v.voice_id === draft?.voice_id), [voices, draft]);
  const kb = useMemo(() => kbs?.find((k) => k.knowledge_base_id === draft?.knowledge_base_id), [kbs, draft]);

  if (!agent || !draft) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="glass rounded-xl p-8 text-center">
          <p className="text-muted-foreground">Agent not found.</p>
          <Button asChild variant="secondary" className="mt-4"><Link to="/agents">Back to agents</Link></Button>
        </div>
      </div>
    );
  }

  const update = <K extends keyof Agent>(key: K, value: Agent[K]) => setDraft({ ...draft, [key]: value });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 pb-32">
      <button
        onClick={() => navigate({ to: "/agents" })}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to agents
      </button>

      <PageHeader title={draft.agent_name} description="Configure your agent's voice, prompt, and behavior." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="glass rounded-xl p-5">
          <Tabs defaultValue="general">
            <TabsList className="flex flex-wrap gap-1 bg-transparent p-0">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="voice">Voice</TabsTrigger>
              <TabsTrigger value="llm">LLM</TabsTrigger>
              <TabsTrigger value="kb">Knowledge</TabsTrigger>
              <TabsTrigger value="behavior">Behavior</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="mt-6 space-y-5">
              <Field label="Agent Name">
                <Input value={draft.agent_name} onChange={(e) => update("agent_name", e.target.value)} />
              </Field>
              <Field label="Description">
                <Textarea value={draft.description ?? ""} onChange={(e) => update("description", e.target.value)} />
              </Field>
              <Field label="Webhook URL">
                <Input type="url" value={draft.webhook_url ?? ""} onChange={(e) => update("webhook_url", e.target.value)} placeholder="https://your-api.example.com/webhook" />
              </Field>
              <Field label="Begin Message">
                <Input value={draft.begin_message} onChange={(e) => update("begin_message", e.target.value)} />
              </Field>
            </TabsContent>

            <TabsContent value="voice" className="mt-6 space-y-5">
              <Field label="Voice">
                <div className="flex gap-2">
                  <Select value={draft.voice_id} onValueChange={(v) => update("voice_id", v)}>
                    <SelectTrigger className="flex-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {voices?.map((v) => (
                        <SelectItem key={v.voice_id} value={v.voice_id}>
                          {v.voice_name} · {v.provider} · {v.gender}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="secondary" size="icon" onClick={() => toast.info(`Previewing ${voice?.voice_name}`)}>
                    <Play className="h-4 w-4" />
                  </Button>
                </div>
              </Field>
              <SliderField label="Voice Speed" value={draft.voice_speed} min={0.5} max={2} step={0.05} onChange={(v) => update("voice_speed", v)} suffix="x" />
              <SliderField label="Voice Temperature" value={draft.voice_temperature} min={0} max={2} step={0.05} onChange={(v) => update("voice_temperature", v)} />
              <Field label="Ambient Sound">
                <Select value={draft.ambient_sound} onValueChange={(v) => update("ambient_sound", v as Agent["ambient_sound"])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ambientSoundOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            </TabsContent>

            <TabsContent value="llm" className="mt-6 space-y-5">
              <Field label="LLM Model">
                <Select value={draft.llm_model} onValueChange={(v) => update("llm_model", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {availableLlmModels.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="System Prompt">
                <Textarea
                  value={draft.general_prompt}
                  onChange={(e) => update("general_prompt", e.target.value)}
                  className="min-h-56 font-mono text-xs leading-relaxed"
                />
              </Field>
              <SliderField label="Temperature" value={draft.temperature} min={0} max={1} step={0.05} onChange={(v) => update("temperature", v)} />
            </TabsContent>

            <TabsContent value="kb" className="mt-6 space-y-4">
              <div className="glass flex items-center justify-between rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary"><BookOpen className="h-5 w-5" /></div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">Linked KB</div>
                    <div className="font-medium">{kb?.knowledge_base_name ?? "None attached"}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Dialog>
                    <DialogTrigger asChild><Button variant="secondary" size="sm">Link KB</Button></DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle>Select a Knowledge Base</DialogTitle></DialogHeader>
                      <div className="space-y-2">
                        {kbs?.map((k) => (
                          <button
                            key={k.knowledge_base_id}
                            onClick={() => { update("knowledge_base_id", k.knowledge_base_id); toast.success(`Linked ${k.knowledge_base_name}`); }}
                            className="flex w-full items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] p-3 text-left transition-colors hover:bg-white/[0.04]"
                          >
                            <div>
                              <div className="font-medium">{k.knowledge_base_name}</div>
                              <div className="text-xs text-muted-foreground">{k.sources_count} sources</div>
                            </div>
                            <StatusBadge status={k.status} />
                          </button>
                        ))}
                      </div>
                    </DialogContent>
                  </Dialog>
                  {draft.knowledge_base_id && (
                    <Button size="sm" variant="ghost" onClick={() => update("knowledge_base_id", null)}>Unlink</Button>
                  )}
                </div>
              </div>
              <Link to="/knowledge-base" className="inline-flex text-sm text-primary hover:text-[color:var(--primary-glow)]">
                Manage knowledge bases →
              </Link>
            </TabsContent>

            <TabsContent value="behavior" className="mt-6 space-y-5">
              <SliderField label="Responsiveness" hint="How quickly the agent starts responding" value={draft.responsiveness} min={0} max={1} step={0.05} onChange={(v) => update("responsiveness", v)} />
              <SliderField label="Interruption Sensitivity" value={draft.interruption_sensitivity} min={0} max={1} step={0.05} onChange={(v) => update("interruption_sensitivity", v)} />

              <div className="glass flex items-center justify-between rounded-lg p-4">
                <div>
                  <div className="font-medium">Backchannel</div>
                  <div className="text-xs text-muted-foreground">Agent says "uh-huh", "yeah" while listening</div>
                </div>
                <Switch checked={draft.backchannel_enabled} onCheckedChange={(v) => update("backchannel_enabled", v)} />
              </div>
              {draft.backchannel_enabled && (
                <Field label="Backchannel Frequency">
                  <Select value={draft.backchannel_frequency} onValueChange={(v) => update("backchannel_frequency", v as Agent["backchannel_frequency"])}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              )}
              <div className="glass flex items-center justify-between rounded-lg p-4">
                <div>
                  <div className="font-medium">Voicemail Detection</div>
                  <div className="text-xs text-muted-foreground">Detect and handle voicemail systems</div>
                </div>
                <Switch checked={draft.voicemail_detection_enabled} onCheckedChange={(v) => update("voicemail_detection_enabled", v)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="End Call After Silence (s)">
                  <Input type="number" value={draft.end_call_after_silence_ms / 1000} onChange={(e) => update("end_call_after_silence_ms", Number(e.target.value) * 1000)} />
                </Field>
                <Field label="Max Call Duration (s)">
                  <Input type="number" value={draft.max_call_duration_ms / 1000} onChange={(e) => update("max_call_duration_ms", Number(e.target.value) * 1000)} />
                </Field>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Live preview */}
        <aside className="lg:sticky lg:top-6 lg:h-fit">
          <div className="glass rounded-xl p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-primary to-[color:var(--primary-glow)]"><Bot className="h-5 w-5 text-primary-foreground" /></div>
              <div className="min-w-0">
                <div className="truncate font-semibold">{draft.agent_name}</div>
                <StatusBadge status={draft.status} />
              </div>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <PreviewRow label="Voice" value={voice?.voice_name ?? draft.voice_id} extra={voice?.provider} />
              <PreviewRow label="Model" value={draft.llm_model} mono />
              <PreviewRow label="Speed" value={`${draft.voice_speed}x`} />
              <PreviewRow label="Temp" value={draft.temperature.toFixed(2)} />
              <PreviewRow label="KB" value={kb?.knowledge_base_name ?? "None"} />
              <PreviewRow label="Ambient" value={draft.ambient_sound} />
            </dl>
            <div className="mt-5 border-t border-white/5 pt-4">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">First message</div>
              <p className="mt-2 text-sm italic text-foreground/90">"{draft.begin_message}"</p>
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky save bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="text-sm text-muted-foreground">Unsaved changes will be lost</div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setDraft(agent)}><X className="h-4 w-4" /> Discard</Button>
            <Button onClick={() => toast.success("Agent saved")}><Save className="h-4 w-4" /> Save changes</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function SliderField({ label, hint, value, min, max, step, onChange, suffix }: { label: string; hint?: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <div>
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
          {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <span className="font-mono text-sm tabular-nums text-foreground">{value.toFixed(2)}{suffix}</span>
      </div>
      <Slider value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} />
    </div>
  );
}

function PreviewRow({ label, value, extra, mono }: { label: string; value: string; extra?: string; mono?: boolean }) {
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
