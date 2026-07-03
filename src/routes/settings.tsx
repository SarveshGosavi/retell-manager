import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, Eye, EyeOff, KeyRound, RefreshCcw, Webhook } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApiKey } from "@/contexts/api-key-context";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const { apiKey, setApiKey } = useApiKey();
  const [show, setShow] = useState(false);
  const [draft, setDraft] = useState(apiKey);
  const [webhook, setWebhook] = useState("");

  const masked = apiKey ? `${apiKey.slice(0, 4)}${"•".repeat(Math.max(0, apiKey.length - 8))}${apiKey.slice(-4)}` : "";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader title="Settings" description="Manage your API keys, webhooks, and account." />

      <div className="space-y-6">
        <section className="glass rounded-xl p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary"><KeyRound className="h-5 w-5" /></div>
            <div>
              <h2 className="font-semibold">Retell API Key</h2>
              <p className="text-sm text-muted-foreground">Used for all Retell API calls from the browser.</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <Label>Current key</Label>
            <div className="flex items-center gap-2">
              <div className="flex-1 rounded-md border border-white/5 bg-white/[0.02] px-3 py-2 font-mono text-sm">
                {apiKey ? (show ? apiKey : masked) : <span className="text-muted-foreground">No API key configured</span>}
              </div>
              {apiKey && (
                <>
                  <Button size="icon" variant="secondary" onClick={() => setShow((v) => !v)}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button>
                  <Button size="icon" variant="secondary" onClick={() => { navigator.clipboard.writeText(apiKey); toast.success("API key copied"); }}><Copy className="h-4 w-4" /></Button>
                </>
              )}
            </div>

            <Label className="mt-4 block">Set a new key</Label>
            <div className="flex gap-2">
              <Input placeholder="key_..." value={draft} onChange={(e) => setDraft(e.target.value)} type="password" />
              <Button onClick={() => { setApiKey(draft.trim()); toast.success("API key saved"); }}>Save</Button>
              <Button variant="ghost" onClick={() => toast.info("Regenerate on retellai.com")}><RefreshCcw className="h-4 w-4" /> Regenerate</Button>
            </div>
          </div>
        </section>

        <section className="glass rounded-xl p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary"><Webhook className="h-5 w-5" /></div>
            <div>
              <h2 className="font-semibold">Global Webhook URL</h2>
              <p className="text-sm text-muted-foreground">Receive events for all agents by default.</p>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <Input placeholder="https://your-app.com/webhook" value={webhook} onChange={(e) => setWebhook(e.target.value)} />
            <Button onClick={() => toast.success("Webhook saved")}>Save</Button>
          </div>
        </section>

        <section className="glass rounded-xl p-6">
          <h2 className="font-semibold">Account</h2>
          <dl className="mt-4 divide-y divide-white/5 text-sm">
            <div className="flex justify-between py-3"><dt className="text-muted-foreground">Concurrency limit</dt><dd className="font-mono">20</dd></div>
            <div className="flex justify-between py-3"><dt className="text-muted-foreground">Plan</dt><dd>Pay as you go</dd></div>
            <div className="flex justify-between py-3"><dt className="text-muted-foreground">Email</dt><dd>admin@retell.io</dd></div>
          </dl>
        </section>
      </div>
    </div>
  );
}
