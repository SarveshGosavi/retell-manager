import type { Agent, Call, KnowledgeBase, Voice } from "./retell-types";

export const mockVoices: Voice[] = [
  { voice_id: "11labs-adrian", voice_name: "Adrian", provider: "elevenlabs", gender: "male", accent: "American", age: "middle-aged", preview_audio_url: "" },
  { voice_id: "11labs-anna", voice_name: "Anna", provider: "elevenlabs", gender: "female", accent: "British", age: "young", preview_audio_url: "" },
  { voice_id: "cartesia-sonic", voice_name: "Sonic", provider: "cartesia", gender: "female", accent: "American", age: "young", preview_audio_url: "" },
  { voice_id: "openai-nova", voice_name: "Nova", provider: "openai", gender: "female", accent: "American", age: "young", preview_audio_url: "" },
  { voice_id: "openai-onyx", voice_name: "Onyx", provider: "openai", gender: "male", accent: "American", age: "middle-aged", preview_audio_url: "" },
  { voice_id: "minimax-luna", voice_name: "Luna", provider: "minimax", gender: "female", accent: "Neutral", age: "young", preview_audio_url: "" },
  { voice_id: "fish-koga", voice_name: "Koga", provider: "fish_audio", gender: "male", accent: "Japanese", age: "middle-aged", preview_audio_url: "" },
  { voice_id: "11labs-marcus", voice_name: "Marcus", provider: "elevenlabs", gender: "male", accent: "Australian", age: "middle-aged", preview_audio_url: "" },
];

export const mockKnowledgeBases: KnowledgeBase[] = [
  { knowledge_base_id: "kb_01", knowledge_base_name: "Product Documentation", status: "ready", sources_count: 12, created_at: "2025-06-20T10:00:00Z", urls: ["https://docs.example.com"], files: [], text: "" },
  { knowledge_base_id: "kb_02", knowledge_base_name: "Support FAQs", status: "ready", sources_count: 34, created_at: "2025-06-15T14:22:00Z" },
  { knowledge_base_id: "kb_03", knowledge_base_name: "Sales Playbook", status: "processing", sources_count: 5, created_at: "2025-07-02T09:11:00Z" },
];

const now = Date.now();

export const mockAgents: Agent[] = [
  {
    agent_id: "agent_01",
    agent_name: "Sales Qualifier",
    description: "Qualifies inbound sales leads and books demos.",
    voice_id: "11labs-adrian",
    voice_speed: 1,
    voice_temperature: 1,
    ambient_sound: "none",
    llm_model: "gpt-4o",
    general_prompt: "You are a friendly sales qualifier. Ask about company size, use case, and timeline.",
    temperature: 0.7,
    begin_message: "Hi, thanks for reaching out! Mind if I ask a few quick questions?",
    webhook_url: "https://example.com/webhook",
    knowledge_base_id: "kb_02",
    status: "active",
    responsiveness: 0.8,
    interruption_sensitivity: 0.6,
    backchannel_enabled: true,
    backchannel_frequency: "medium",
    voicemail_detection_enabled: true,
    end_call_after_silence_ms: 15000,
    max_call_duration_ms: 600000,
    last_modification_timestamp: now - 1000 * 60 * 60 * 3,
  },
  {
    agent_id: "agent_02",
    agent_name: "Support Concierge",
    description: "Handles tier-1 customer support and routes escalations.",
    voice_id: "openai-nova",
    voice_speed: 1.1,
    voice_temperature: 0.9,
    ambient_sound: "call-center",
    llm_model: "claude-3.5-sonnet",
    general_prompt: "You are an empathetic support agent. Diagnose issues and offer solutions from the knowledge base.",
    temperature: 0.5,
    begin_message: "Hello! This is support. How can I help you today?",
    knowledge_base_id: "kb_01",
    status: "active",
    responsiveness: 0.9,
    interruption_sensitivity: 0.7,
    backchannel_enabled: true,
    backchannel_frequency: "high",
    voicemail_detection_enabled: false,
    end_call_after_silence_ms: 20000,
    max_call_duration_ms: 1200000,
    last_modification_timestamp: now - 1000 * 60 * 60 * 26,
  },
  {
    agent_id: "agent_03",
    agent_name: "Appointment Scheduler",
    description: "Books appointments for the clinic.",
    voice_id: "cartesia-sonic",
    voice_speed: 1,
    voice_temperature: 1,
    ambient_sound: "none",
    llm_model: "gemini-2.5-pro",
    general_prompt: "You schedule appointments. Confirm availability and send calendar invites.",
    temperature: 0.4,
    begin_message: "Hi, I can help you book an appointment. What day works?",
    knowledge_base_id: null,
    status: "inactive",
    responsiveness: 0.7,
    interruption_sensitivity: 0.5,
    backchannel_enabled: false,
    backchannel_frequency: "low",
    voicemail_detection_enabled: true,
    end_call_after_silence_ms: 10000,
    max_call_duration_ms: 300000,
    last_modification_timestamp: now - 1000 * 60 * 60 * 24 * 3,
  },
];

const statuses: Call["status"][] = ["completed", "completed", "completed", "failed", "in-progress"];

export const mockCalls: Call[] = Array.from({ length: 24 }).map((_, i) => {
  const agent = mockAgents[i % mockAgents.length];
  return {
    call_id: `call_${(1000 + i).toString(16)}${Math.random().toString(36).slice(2, 8)}`,
    agent_id: agent.agent_id,
    agent_name: agent.agent_name,
    direction: i % 3 === 0 ? "outbound" : "inbound",
    from_number: `+1415555${(1000 + i).toString().padStart(4, "0")}`,
    to_number: `+1628555${(2000 + i).toString().padStart(4, "0")}`,
    duration_ms: (60 + Math.floor(Math.random() * 300)) * 1000,
    status: statuses[i % statuses.length],
    cost_cents: 5 + Math.floor(Math.random() * 45),
    start_timestamp: now - i * 1000 * 60 * 37,
    disconnection_reason: i % 5 === 3 ? "user_hangup" : "agent_hangup",
    transcript: "Agent: Hi there!\nUser: Hello, I have a question about your service...\nAgent: Sure, I'd love to help.",
  };
});

export const availableLlmModels = [
  "gpt-4o",
  "gpt-4o-mini",
  "gpt-4.1",
  "claude-3.5-sonnet",
  "claude-sonnet-4",
  "gemini-2.0-flash",
  "gemini-2.5-pro",
];

export const ambientSoundOptions = [
  "none",
  "coffee-shop",
  "convention-hall",
  "summer-outdoor",
  "mountain-outdoor",
  "static-noise",
  "call-center",
] as const;
