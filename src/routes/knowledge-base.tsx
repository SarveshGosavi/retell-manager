import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, FileText, Link as LinkIcon, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useKnowledgeBases, useCreateKnowledgeBase, useUpdateKnowledgeBase, useDeleteKnowledgeBase } from "@/hooks/use-retell";
import type { KnowledgeBase } from "@/lib/retell-types";

export const Route = createFileRoute("/knowledge-base")({
  component: KnowledgeBasePage,
});

function KnowledgeBasePage() {
  const { data: kbs, isLoading } = useKnowledgeBases();
  const deleteMutation = useDeleteKnowledgeBase();
  const [editing, setEditing] = useState<KnowledgeBase | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Knowledge Base"
        description="Give your agents context by uploading documents, URLs, or text."
        actions={<Button className="gap-1.5" onClick={() => setIsCreating(true)}><Plus className="h-4 w-4" /> Create New KB</Button>}
      />

      {isLoading ? (
        <div className="glass rounded-xl p-4"><Skeleton className="h-40 w-full" /></div>
      ) : kbs && kbs.length > 0 ? (
        <div className="glass overflow-hidden rounded-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Sources</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Created</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {kbs.map((k) => (
                  <tr key={k.knowledge_base_id} className="border-b border-white/5 transition-colors last:border-0 hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-medium">{k.knowledge_base_name}</td>
                    <td className="px-4 py-3 tabular-nums">{k.sources_count}</td>
                    <td className="px-4 py-3"><StatusBadge status={k.status} /></td>
                    <td className="px-4 py-3 text-muted-foreground">{k.created_at ? new Date(k.created_at).toLocaleDateString() : "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="secondary" onClick={() => setEditing(k)}>Manage</Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-destructive hover:bg-destructive/10" 
                          disabled={deleteMutation.isPending}
                          onClick={async () => {
                            if (confirm("Are you sure you want to delete this knowledge base?")) {
                              try {
                                await deleteMutation.mutateAsync(k.knowledge_base_id);
                                toast.success("Knowledge base deleted");
                              } catch (e: any) {
                                toast.error(e.message || "Failed to delete");
                              }
                            }
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyKB onCreate={() => setIsCreating(true)} />
      )}

      <Dialog open={!!editing || isCreating} onOpenChange={(v) => { if (!v) { setEditing(null); setIsCreating(false); } }}>
        <DialogContent className="max-w-2xl bg-card">
          <DialogHeader><DialogTitle>{editing ? editing.knowledge_base_name : "Create New Knowledge Base"}</DialogTitle></DialogHeader>
          <KBEditor kb={editing} onSaved={() => { setEditing(null); setIsCreating(false); }} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function KBEditor({ kb, onSaved }: { kb: KnowledgeBase | null, onSaved: () => void }) {
  const [name, setName] = useState(kb?.knowledge_base_name ?? "");
  const [urls, setUrls] = useState<string[]>(kb?.urls ?? []);
  const [newUrl, setNewUrl] = useState("");
  const [text, setText] = useState(kb?.text ?? "");
  const [filesData, setFilesData] = useState<{ name: string; base64: string }[]>([]);
  
  const createMutation = useCreateKnowledgeBase();
  const updateMutation = useUpdateKnowledgeBase();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSave = async () => {
    if (!name.trim()) return toast.error("Name is required");
    
    try {
      if (kb) {
        await updateMutation.mutateAsync({ id: kb.knowledge_base_id, payload: { knowledge_base_name: name } });
        toast.success("Knowledge base updated");
      } else {
        const payload: any = { knowledge_base_name: name };
        if (urls.length > 0) payload.knowledge_base_urls = urls;
        if (text.trim()) payload.knowledge_base_texts = [{ text: text.trim(), title: "Uploaded Text" }];
        if (filesData.length > 0) payload.files = filesData;
        
        if (!payload.knowledge_base_urls && !payload.knowledge_base_texts && !payload.files) {
          return toast.error("Please provide at least one URL, file, or text content.");
        }
        
        await createMutation.mutateAsync(payload);
        toast.success("Knowledge base created");
      }
      onSaved();
    } catch (e: any) {
      toast.error(e.message || "Failed to save knowledge base");
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label className="text-xs uppercase tracking-wider text-muted-foreground">Name</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      <Tabs defaultValue="urls">
        <TabsList>
          <TabsTrigger value="urls"><LinkIcon className="mr-1 h-3.5 w-3.5" /> URLs</TabsTrigger>
          <TabsTrigger value="files"><Upload className="mr-1 h-3.5 w-3.5" /> Files</TabsTrigger>
          <TabsTrigger value="text"><FileText className="mr-1 h-3.5 w-3.5" /> Text</TabsTrigger>
        </TabsList>

        <TabsContent value="urls" className="space-y-3">
          <div className="flex gap-2">
            <Input placeholder="https://docs.example.com" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} />
            <Button onClick={() => { if (newUrl) { setUrls([...urls, newUrl]); setNewUrl(""); } }}>Add</Button>
          </div>
          <ul className="space-y-2">
            {urls.map((u, i) => (
              <li key={i} className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-sm">
                <span className="truncate font-mono text-xs">{u}</span>
                <button onClick={() => setUrls(urls.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
            {urls.length === 0 && <li className="rounded-lg border border-dashed border-white/10 py-6 text-center text-xs text-muted-foreground">No URLs added yet.</li>}
          </ul>
        </TabsContent>

        <TabsContent value="files">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/10 py-12 text-center transition-colors hover:border-primary/40">
            <Upload className="mb-2 h-6 w-6 text-muted-foreground" />
            <span className="text-sm font-medium">Drop files or click to upload</span>
            <span className="mt-1 text-xs text-muted-foreground">.pdf, .docx, .txt, .md, .csv</span>
            <input 
              type="file" 
              multiple 
              accept=".pdf,.docx,.txt,.md,.json,.csv" 
              className="hidden" 
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                if (files.length === 0) return;
                
                let processed = 0;
                files.forEach((file) => {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    if (event.target?.result) {
                      setFilesData(prev => [...prev, { name: file.name, base64: event.target!.result as string }]);
                    }
                    processed++;
                    if (processed === files.length) {
                      toast.success(`Successfully loaded ${files.length} file(s)`);
                    }
                  };
                  reader.readAsDataURL(file);
                });
              }}
            />
          </label>
          
          {filesData.length > 0 && (
            <ul className="mt-4 space-y-2">
              {filesData.map((f, i) => (
                <li key={i} className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-sm">
                  <span className="truncate font-mono text-xs">{f.name}</span>
                  <button onClick={() => setFilesData(filesData.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="text">
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="min-h-48 font-mono text-xs" placeholder="Paste raw text content..." />
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onSaved} disabled={isPending}>Cancel</Button>
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
}

function EmptyKB({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="glass mx-auto flex max-w-md flex-col items-center rounded-xl px-6 py-16 text-center bg-card">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
        <BookOpen className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">No knowledge bases</h3>
      <p className="mt-1 text-sm text-muted-foreground">Create one to give your agents expertise.</p>
      <Button className="mt-6 gap-1.5" onClick={onCreate}><Plus className="h-4 w-4" /> Create KB</Button>
    </div>
  );
}
