import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState, useRef } from "react";
import { ArrowLeft, BookOpen, Bot, Play, Square, Save, X, Mic } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useAgent, useKnowledgeBases, useVoices, useUpdateAgent } from "@/hooks/use-retell";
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
  const updateAgentMutation = useUpdateAgent();
  const [draft, setDraft] = useState<Agent | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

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
    <div className="mx-auto h-screen flex flex-col p-4 sm:p-6 lg:p-8 bg-background">
      {/* Header Area */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate({ to: "/agents" })}
            className="p-2 border border-border rounded-md hover:bg-muted transition-colors bg-card"
          >
            <ArrowLeft className="h-4 w-4 text-foreground" />
          </button>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold">{draft.agent_name}</h1>
            <span className="text-xs bg-muted px-2 py-0.5 rounded-full border border-border text-muted-foreground flex items-center gap-1"><Bot className="h-3 w-3"/> Environment</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {updateAgentMutation.isPending && <span className="text-sm text-muted-foreground">Saving...</span>}
          <Button variant="ghost" onClick={() => setDraft(agent)}><X className="h-4 w-4 mr-1" /> Discard</Button>
          <Button 
            onClick={() => {
              toast.promise(updateAgentMutation.mutateAsync(draft), {
                loading: "Saving agent...",
                success: "Agent saved successfully",
                error: (err) => `Failed to save: ${err.message}`,
              });
            }}
            disabled={updateAgentMutation.isPending}
            className="bg-[#1c1c1f] text-white hover:bg-[#2c2c2f]"
          >
            <Save className="h-4 w-4 mr-2" /> Publish
          </Button>
        </div>
      </div>

      {/* 2 Columns */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
        
        {/* Left Column (Prompt & Core setup) */}
        <div className="flex flex-col border border-border rounded-xl bg-card overflow-hidden">
          <div className="flex items-center gap-2 p-3 border-b border-border bg-muted/30">
             <Select value={draft.llm_model} onValueChange={(v) => update("llm_model", v)}>
               <SelectTrigger className="h-8 border-transparent bg-transparent hover:bg-muted w-auto font-medium">
                 <SelectValue />
               </SelectTrigger>
               <SelectContent>
                 {availableLlmModels.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
               </SelectContent>
             </Select>

             <Select value={draft.voice_id} onValueChange={(v) => update("voice_id", v)}>
               <SelectTrigger className="h-8 border-transparent bg-transparent hover:bg-muted w-auto font-medium">
                 <SelectValue />
               </SelectTrigger>
               <SelectContent>
                 {voices?.map((v) => <SelectItem key={v.voice_id} value={v.voice_id}>{v.voice_name}</SelectItem>)}
               </SelectContent>
             </Select>
             
             <Button 
               variant="ghost" 
               size="icon" 
               className="h-8 w-8 ml-auto"
               onClick={() => {
                 if (!voice?.preview_audio_url) return toast.error("No preview available");
                 if (isPlaying) {
                   audioRef.current?.pause();
                   setIsPlaying(false);
                 } else {
                   if (!audioRef.current) {
                     audioRef.current = new Audio(voice.preview_audio_url);
                     audioRef.current.onended = () => setIsPlaying(false);
                   } else {
                     audioRef.current.src = voice.preview_audio_url;
                   }
                   audioRef.current.play().then(() => setIsPlaying(true)).catch(() => toast.error("Failed to play preview"));
                 }
               }}
             >
               {isPlaying ? <Square className="h-4 w-4 text-primary" /> : <Play className="h-4 w-4 text-muted-foreground" />}
             </Button>
          </div>
          <div className="flex-1 p-0 relative">
             <Textarea
               value={draft.general_prompt}
               onChange={(e) => update("general_prompt", e.target.value)}
               placeholder="Type in a universal prompt for your agent, such as its role, conversational style, objective, etc."
               className="h-full w-full resize-none border-none shadow-none text-sm p-4 focus-visible:ring-0 leading-relaxed"
             />
          </div>
          <div className="p-3 border-t border-border bg-muted/10">
            <Label className="text-xs font-semibold text-muted-foreground mb-2 block">Welcome Message</Label>
            <Input 
              value={draft.begin_message} 
              onChange={(e) => update("begin_message", e.target.value)} 
              className="border-none shadow-none bg-transparent px-0 h-auto font-medium focus-visible:ring-0"
              placeholder="e.g. Hello, how can I help you today?"
            />
          </div>
        </div>

        {/* Middle Column (Accordions) */}
        <div className="flex flex-col border border-border rounded-xl bg-card overflow-y-auto custom-scrollbar">
          <Accordion type="multiple" defaultValue={["general", "speech"]} className="w-full">
            <AccordionItem value="general" className="border-border">
              <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/50 data-[state=open]:bg-muted/30">General Settings</AccordionTrigger>
              <AccordionContent className="px-5 pt-4 pb-6 space-y-5">
                <Field label="Agent Name">
                  <Input value={draft.agent_name} onChange={(e) => update("agent_name", e.target.value)} />
                </Field>
                <Field label="Description">
                  <Textarea value={draft.description ?? ""} onChange={(e) => update("description", e.target.value)} />
                </Field>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="knowledge" className="border-border">
              <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/50 data-[state=open]:bg-muted/30">Knowledge Base</AccordionTrigger>
              <AccordionContent className="px-5 pt-4 pb-6">
                <div className="flex items-center justify-between border rounded-lg p-3 bg-muted/20">
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{kb?.knowledge_base_name ?? "None attached"}</span>
                  </div>
                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild><Button variant="secondary" size="sm">Select</Button></DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Select a Knowledge Base</DialogTitle></DialogHeader>
                        <div className="space-y-2 mt-2">
                          {kbs?.map((k) => (
                            <button
                              key={k.knowledge_base_id}
                              onClick={() => { update("knowledge_base_id", k.knowledge_base_id); toast.success(`Linked ${k.knowledge_base_name}`); }}
                              className="flex w-full items-center justify-between rounded-lg border border-border bg-card p-3 text-left transition-colors hover:bg-muted"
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
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="speech" className="border-border">
              <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/50 data-[state=open]:bg-muted/30">Speech Settings</AccordionTrigger>
              <AccordionContent className="px-5 pt-4 pb-6 space-y-6">
                <SliderField label="Voice Speed" value={draft.voice_speed ?? 1} min={0.5} max={2} step={0.05} onChange={(v) => update("voice_speed", v)} suffix="x" />
                <SliderField label="Voice Temperature" value={draft.voice_temperature ?? 1} min={0} max={2} step={0.05} onChange={(v) => update("voice_temperature", v)} />
                <Field label="Ambient Sound">
                  <Select value={draft.ambient_sound} onValueChange={(v) => update("ambient_sound", v as Agent["ambient_sound"])}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ambientSoundOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <SliderField label="LLM Temperature" value={draft.temperature ?? 1} min={0} max={1} step={0.05} onChange={(v) => update("temperature", v)} />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="call" className="border-border">
              <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/50 data-[state=open]:bg-muted/30">Call Settings</AccordionTrigger>
              <AccordionContent className="px-5 pt-4 pb-6 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <Field label="End Call After Silence (s)">
                    <Input type="number" value={(draft.end_call_after_silence_ms ?? 10000) / 1000} onChange={(e) => update("end_call_after_silence_ms", Number(e.target.value) * 1000)} />
                  </Field>
                  <Field label="Max Call Duration (s)">
                    <Input type="number" value={(draft.max_call_duration_ms ?? 3600000) / 1000} onChange={(e) => update("max_call_duration_ms", Number(e.target.value) * 1000)} />
                  </Field>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="behavior" className="border-border">
              <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/50 data-[state=open]:bg-muted/30">Behavior</AccordionTrigger>
              <AccordionContent className="px-5 pt-4 pb-6 space-y-6">
                <SliderField label="Responsiveness" hint="How quickly the agent starts responding" value={draft.responsiveness ?? 1} min={0} max={1} step={0.05} onChange={(v) => update("responsiveness", v)} />
                <SliderField label="Interruption Sensitivity" value={draft.interruption_sensitivity ?? 1} min={0} max={1} step={0.05} onChange={(v) => update("interruption_sensitivity", v)} />
                <div className="flex items-center justify-between border rounded-lg p-4 bg-muted/10">
                  <div>
                    <div className="font-medium text-sm">Backchannel</div>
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
                <div className="flex items-center justify-between border rounded-lg p-4 bg-muted/10">
                  <div>
                    <div className="font-medium text-sm">Voicemail Detection</div>
                    <div className="text-xs text-muted-foreground">Detect and handle voicemail systems</div>
                  </div>
                  <Switch checked={draft.voicemail_detection_enabled} onCheckedChange={(v) => update("voicemail_detection_enabled", v)} />
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="webhook" className="border-border border-b-0">
              <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/50 data-[state=open]:bg-muted/30">Webhook Settings</AccordionTrigger>
              <AccordionContent className="px-5 pt-4 pb-6">
                <Field label="Webhook URL">
                  <Input type="url" value={draft.webhook_url ?? ""} onChange={(e) => update("webhook_url", e.target.value)} placeholder="https://your-api.example.com/webhook" />
                </Field>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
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
