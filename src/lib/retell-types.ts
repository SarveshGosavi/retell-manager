export type CallStatus = "completed" | "failed" | "in-progress" | "registered";
export type AgentStatus = "active" | "inactive";
export type VoiceProvider = "elevenlabs" | "cartesia" | "openai" | "minimax" | "fish_audio" | "platform";
export type Gender = "male" | "female";
export type AmbientSound =
  | "none"
  | "coffee-shop"
  | "convention-hall"
  | "summer-outdoor"
  | "mountain-outdoor"
  | "static-noise"
  | "call-center";

export interface Voice {
  voice_id: string;
  voice_name: string;
  provider: VoiceProvider;
  gender: Gender;
  accent?: string;
  age?: string;
  preview_audio_url?: string;
}

export interface KnowledgeBase {
  knowledge_base_id: string;
  knowledge_base_name: string;
  status: "ready" | "processing" | "error";
  sources_count: number;
  urls?: string[];
  files?: { name: string; size: number }[];
  text?: string;
  created_at: string;
}

export interface Agent {
  agent_id: string;
  agent_name: string;
  description?: string;
  voice_id: string;
  voice_speed: number;
  voice_temperature: number;
  ambient_sound: AmbientSound;
  llm_model: string;
  general_prompt: string;
  temperature: number;
  begin_message: string;
  webhook_url?: string;
  knowledge_base_id?: string | null;
  response_engine?: {
    type: string;
    llm_id: string;
    version?: number;
  };
  status: AgentStatus;
  responsiveness: number;
  interruption_sensitivity: number;
  backchannel_enabled: boolean;
  backchannel_frequency: "low" | "medium" | "high";
  voicemail_detection_enabled: boolean;
  end_call_after_silence_ms: number;
  max_call_duration_ms: number;
  last_modification_timestamp: number;
}

export interface Call {
  call_id: string;
  agent_id: string;
  agent_name: string;
  direction: "inbound" | "outbound";
  from_number: string;
  to_number: string;
  duration_ms: number;
  status: CallStatus;
  cost_cents: number;
  start_timestamp: number;
  disconnection_reason?: string;
  transcript?: string;
  recording_url?: string;
}
