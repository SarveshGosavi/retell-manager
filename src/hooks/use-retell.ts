import { useQuery } from "@tanstack/react-query";
import { useApiKey } from "@/contexts/api-key-context";
import { mockAgents, mockCalls, mockKnowledgeBases, mockVoices } from "@/lib/mock-data";
import type { Agent, Call, KnowledgeBase, Voice } from "@/lib/retell-types";

const BASE = "https://api.retellai.com";

async function retellFetch<T>(path: string, apiKey: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`Retell API ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

// Each hook falls back to mock data when no API key is set so the UI is fully
// browsable during development.

export function useAgents() {
  const { apiKey, hasKey } = useApiKey();
  return useQuery<Agent[]>({
    queryKey: ["agents", hasKey],
    queryFn: async () => {
      if (!hasKey) return mockAgents;
      try {
        return await retellFetch<Agent[]>("/list-agents", apiKey);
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
        return await retellFetch<Voice[]>("/list-voices", apiKey);
      } catch {
        return mockVoices;
      }
    },
    staleTime: 5 * 60_000,
  });
}

export function useKnowledgeBases() {
  const { apiKey, hasKey } = useApiKey();
  return useQuery<KnowledgeBase[]>({
    queryKey: ["knowledge-bases", hasKey],
    queryFn: async () => {
      if (!hasKey) return mockKnowledgeBases;
      try {
        return await retellFetch<KnowledgeBase[]>("/list-knowledge-bases", apiKey);
      } catch {
        return mockKnowledgeBases;
      }
    },
  });
}

export function useCalls() {
  const { apiKey, hasKey } = useApiKey();
  return useQuery<Call[]>({
    queryKey: ["calls", hasKey],
    queryFn: async () => {
      if (!hasKey) return mockCalls;
      try {
        return await retellFetch<Call[]>("/v2/list-calls", apiKey, { method: "POST", body: JSON.stringify({}) });
      } catch {
        return mockCalls;
      }
    },
  });
}
