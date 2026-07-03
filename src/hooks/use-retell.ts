import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiKey } from "@/contexts/api-key-context";
import { retellProxy, retellUploadProxy } from "@/lib/retell-api";
import {
  mockAgents,
  mockCalls,
  mockKnowledgeBases,
  mockVoices,
} from "@/lib/mock-data";
import type { Agent, Call, CallStatus, KnowledgeBase, Voice } from "@/lib/retell-types";

// Only this agent is accessible from the dashboard.
const ALLOWED_AGENT_ID = "agent_3f125d2e33f5b6235e68ad7ba0";

// Each hook falls back to mock data when no API key is set so the UI is fully
// browsable during development.

// Retell's real agent API exposes backchannel_frequency as a continuous
// [0,1] number. The UI only exposes low/medium/high, so we bucket on read
// and pick a representative value on write.
function backchannelFrequencyFromApi(n: number | undefined): Agent["backchannel_frequency"] {
  if (n == null) return "medium";
  if (n <= 0.4) return "low";
  if (n <= 0.75) return "medium";
  return "high";
}
function backchannelFrequencyToApi(f: Agent["backchannel_frequency"]): number {
  return f === "low" ? 0.3 : f === "high" ? 0.9 : 0.6;
}

// Maps a raw /get-agent response (real Retell field names) onto the app's
// Agent shape. `status`/`description` have no Retell equivalent — Retell
// doesn't track either concept, so they're set to sane local-only defaults.
function mapAgentFromApi(raw: any): Agent {
  return {
    agent_id: raw.agent_id,
    agent_name: raw.agent_name ?? "",
    description: "",
    voice_id: raw.voice_id,
    voice_speed: raw.voice_speed ?? 1,
    voice_temperature: raw.voice_temperature ?? 1,
    ambient_sound: raw.ambient_sound ?? "none",
    llm_model: "",
    general_prompt: "",
    temperature: 1,
    begin_message: "",
    webhook_url: raw.webhook_url ?? "",
    knowledge_base_id: null,
    response_engine: raw.response_engine,
    status: "active",
    responsiveness: raw.responsiveness ?? 1,
    interruption_sensitivity: raw.interruption_sensitivity ?? 1,
    backchannel_enabled: !!raw.enable_backchannel,
    backchannel_frequency: backchannelFrequencyFromApi(raw.backchannel_frequency),
    voicemail_detection_enabled: raw.voicemail_option != null,
    end_call_after_silence_ms: raw.end_call_after_silence_ms ?? 600000,
    max_call_duration_ms: raw.max_call_duration_ms ?? 3600000,
    last_modification_timestamp: raw.last_modification_timestamp,
  };
}

export function useAgents() {
  const { apiKey, hasKey } = useApiKey();
  return useQuery<Agent[]>({
    queryKey: ["agents", hasKey],
    queryFn: async () => {
      if (!hasKey) return mockAgents;
      try {
        // Only one agent is ever shown, so fetch it directly instead of
        // paging through /v2/list-agents (which returns summary items only).
        const result = await retellProxy({ data: { path: `/get-agent/${ALLOWED_AGENT_ID}`, apiKey } });
        if (result.error || !result.data) return mockAgents;
        const agent = mapAgentFromApi(result.data);

        if (agent.response_engine?.llm_id) {
          try {
            const llmRes = await retellProxy({ data: { path: `/get-retell-llm/${agent.response_engine.llm_id}`, apiKey } });
            if (llmRes.data) {
              agent.general_prompt = llmRes.data.general_prompt ?? "";
              agent.begin_message = llmRes.data.begin_message ?? "";
              agent.llm_model = llmRes.data.model ?? "";
              agent.temperature = llmRes.data.model_temperature ?? 0;
              agent.knowledge_base_id = llmRes.data.knowledge_base_ids?.[0] ?? null;
            }
          } catch (e) {
            console.error("Failed to fetch llm", e);
          }
        }
        return [agent];
      } catch {
        return mockAgents;
      }
    },
    staleTime: 30_000,
  });
}

export function useAgent(agentId: string) {
  const { data: agents } = useAgents();
  return agents?.find((a) => a.agent_id === agentId);
}

export function useVoices() {
  const { apiKey, hasKey } = useApiKey();
  return useQuery<Voice[]>({
    queryKey: ["voices", hasKey],
    queryFn: async () => {
      if (!hasKey) return mockVoices;
      try {
        const result = await retellProxy({ data: { path: "/list-voices", apiKey } });
        if (result.error || !result.data) return mockVoices;
        return result.data as Voice[];
      } catch {
        return mockVoices;
      }
    },
    staleTime: 5 * 60_000,
  });
}

// Retell's list-knowledge-bases response uses different status names and has
// no sources_count/created_at fields — derive/omit them.
function mapKnowledgeBaseFromApi(raw: any): KnowledgeBase {
  const status: KnowledgeBase["status"] =
    raw.status === "complete" ? "ready" : raw.status === "error" ? "error" : "processing";
  return {
    knowledge_base_id: raw.knowledge_base_id,
    knowledge_base_name: raw.knowledge_base_name,
    status,
    sources_count: raw.knowledge_base_sources?.length ?? 0,
    created_at: raw.last_refreshed_timestamp ? new Date(raw.last_refreshed_timestamp).toISOString() : "",
  };
}

export function useKnowledgeBases() {
  const { apiKey, hasKey } = useApiKey();
  return useQuery<KnowledgeBase[]>({
    queryKey: ["knowledge-bases", hasKey],
    queryFn: async () => {
      if (!hasKey) return [...mockKnowledgeBases];
      try {
        const result = await retellProxy({
          data: { path: "/list-knowledge-bases", apiKey },
        });
        if (result.error || !result.data) return [...mockKnowledgeBases];
        return (result.data as any[]).map(mapKnowledgeBaseFromApi);
      } catch {
        return [...mockKnowledgeBases];
      }
    },
  });
}

// Retell's call_status/call_cost don't match the app's simplified Call shape.
function mapCallStatus(callStatus: string): CallStatus {
  switch (callStatus) {
    case "ongoing":
      return "in-progress";
    case "registered":
      return "registered";
    case "ended":
      return "completed";
    default:
      return "failed";
  }
}
function mapCallFromApi(raw: any): Call {
  return {
    call_id: raw.call_id,
    agent_id: raw.agent_id,
    agent_name: raw.agent_name ?? "",
    direction: raw.direction ?? "inbound",
    from_number: raw.from_number ?? "",
    to_number: raw.to_number ?? "",
    duration_ms: raw.duration_ms ?? 0,
    status: mapCallStatus(raw.call_status),
    cost_cents: raw.call_cost?.combined_cost ?? 0,
    start_timestamp: raw.start_timestamp ?? 0,
    disconnection_reason: raw.disconnection_reason,
    transcript: raw.transcript,
    recording_url: raw.recording_url,
  };
}

export function useCalls() {
  const { apiKey, hasKey } = useApiKey();
  const { data: agents } = useAgents();
  // Get the allowed agent IDs so we can filter calls
  const allowedAgentIds = new Set((agents ?? []).map((a) => a.agent_id));

  return useQuery<Call[]>({
    queryKey: ["calls", hasKey, [...allowedAgentIds].sort().join(",")],
    queryFn: async () => {
      if (!hasKey) return mockCalls;
      try {
        const result = await retellProxy({
          data: {
            path: "/v3/list-calls",
            apiKey,
            method: "POST",
            body: JSON.stringify({}),
          },
        });
        if (result.error || !result.data) return mockCalls;
        const items = (result.data as any)?.items ?? [];
        const all = (items as any[]).map(mapCallFromApi);
        // Only show calls from the allowed agent(s)
        if (allowedAgentIds.size > 0) {
          return all.filter((c) => allowedAgentIds.has(c.agent_id));
        }
        return all;
      } catch {
        return mockCalls;
      }
    },
  });
}

export function useUpdateAgent() {
  const { apiKey, hasKey } = useApiKey();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (agent: Partial<Agent> & { agent_id: string }) => {
      if (!hasKey) {
        return agent as Agent;
      }

      const {
        agent_id,
        last_modification_timestamp,
        general_prompt,
        begin_message,
        llm_model,
        temperature,
        response_engine,
        // These have no Retell equivalent (status/description) or live under
        // a different name/shape on the real API — pulled out so they don't
        // get sent verbatim in agentFields below.
        status,
        description,
        knowledge_base_id,
        backchannel_enabled,
        backchannel_frequency,
        voicemail_detection_enabled,
        ...agentFields
      } = agent as any;

      const agentBody: Record<string, unknown> = { ...agentFields };
      if (backchannel_enabled !== undefined) agentBody.enable_backchannel = backchannel_enabled;
      if (backchannel_frequency !== undefined) {
        agentBody.backchannel_frequency = backchannelFrequencyToApi(backchannel_frequency);
      }
      if (voicemail_detection_enabled !== undefined) {
        agentBody.voicemail_option = voicemail_detection_enabled ? { action: { type: "hangup" } } : null;
      }

      const results = await Promise.all([
        retellProxy({
          data: {
            path: `/update-agent/${agent_id}`,
            method: "PATCH",
            apiKey,
            body: JSON.stringify(agentBody),
          },
        }),
        response_engine?.llm_id
          ? retellProxy({
              data: {
                path: `/update-retell-llm/${response_engine.llm_id}`,
                method: "PATCH",
                apiKey,
                body: JSON.stringify({
                  general_prompt,
                  begin_message,
                  model: llm_model,
                  model_temperature: temperature,
                  knowledge_base_ids: knowledge_base_id ? [knowledge_base_id] : null,
                }),
              },
            })
          : Promise.resolve({ error: null, data: null }),
      ]);

      const failed = results.find((r) => r.error);
      if (failed) throw new Error(failed.error ?? "Failed to save agent");

      return agent as Agent;
    },
    onSuccess: () => {
      // Invalidate the agents query to refetch updated data
      queryClient.invalidateQueries({ queryKey: ["agents"] });
    },
  });
}



export function useCreateKnowledgeBase() {
  const { apiKey, hasKey } = useApiKey();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { knowledge_base_name: string; knowledge_base_urls?: string[]; knowledge_base_texts?: { text: string; title: string }[]; files?: { name: string; base64: string }[] }) => {
      if (!hasKey) {
        const newKb = {
          knowledge_base_id: `kb_mock_${Date.now()}`,
          knowledge_base_name: payload.knowledge_base_name,
          status: "ready",
          sources_count: (payload.knowledge_base_urls?.length ?? 0) + (payload.knowledge_base_texts?.length ?? 0) + (payload.files?.length ?? 0),
          created_at: new Date().toISOString(),
          urls: payload.knowledge_base_urls,
          text: payload.knowledge_base_texts?.[0]?.text,
        } as KnowledgeBase;
        mockKnowledgeBases.push(newKb);
        return newKb;
      }
      
      let result;
      if (payload.files && payload.files.length > 0) {
        result = await retellUploadProxy({
          data: {
            apiKey,
            knowledge_base_name: payload.knowledge_base_name,
            knowledge_base_urls: payload.knowledge_base_urls,
            knowledge_base_texts: payload.knowledge_base_texts,
            files: payload.files,
          },
        });
      } else {
        result = await retellProxy({
          data: {
            path: "/create-knowledge-base",
            method: "POST",
            apiKey,
            body: JSON.stringify(payload),
          },
        });
      }

      if (result.error) throw new Error(result.error);
      return mapKnowledgeBaseFromApi(result.data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledge-bases"] });
    }
  });
}

export function useUpdateKnowledgeBase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: string, payload: { knowledge_base_name?: string } }) => {
      // Retell's API has no rename/update endpoint for knowledge bases —
      // only create, list, delete, and add-sources exist. Renaming is only
      // meaningful in mock mode.
      const index = mockKnowledgeBases.findIndex(k => k.knowledge_base_id === id);
      if (index === -1) {
        throw new Error("Renaming isn't supported by the Retell API — delete and recreate the knowledge base instead.");
      }
      if (payload.knowledge_base_name) {
        mockKnowledgeBases[index].knowledge_base_name = payload.knowledge_base_name;
      }
      return mockKnowledgeBases[index];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledge-bases"] });
    }
  });
}

export function useDeleteKnowledgeBase() {
  const { apiKey, hasKey } = useApiKey();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!hasKey) {
        const index = mockKnowledgeBases.findIndex(k => k.knowledge_base_id === id);
        if (index !== -1) mockKnowledgeBases.splice(index, 1);
        return { success: true };
      }
      const result = await retellProxy({
        data: {
          path: `/delete-knowledge-base/${id}`,
          method: "DELETE",
          apiKey,
        },
      });
      if (result.error) throw new Error(result.error);
      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledge-bases"] });
    }
  });
}


