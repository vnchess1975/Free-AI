export type Role = "system" | "user" | "assistant" | "tool";

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface ModelConfig {
  id: string;
  displayName: string;
  contextWindow: number;
  maxOutputTokens: number;
  temperature: number;
}

export interface GenerateOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  stopSequences?: string[];
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface GenerateResponse {
  text: string;
  model: string;
  finishReason: "stop" | "length" | "tool_call" | "error";
  usage: TokenUsage;
  latencyMs: number;
}

export interface ToolDefinition {
  name: string;
  description: string;
  execute: (input: string) => Promise<string> | string;
}

export interface AgentContext {
  sessionId: string;
  messages: ChatMessage[];
  modelConfig: ModelConfig;
}
