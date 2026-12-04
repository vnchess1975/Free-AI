export interface KnowledgeEntry {
  id: string;
  topic: string;
  tags: string[];
  facts: string[];
}

export interface ScoredPassage {
  entryId: string;
  topic: string;
  fact: string;
  score: number;
}

export interface ConversationTurn {
  role: "user" | "assistant";
  text: string;
  timestamp: number;
}

export interface EngineAnswer {
  text: string;
  matchedTopics: string[];
  usedDynamicComposer: boolean;
  latencyMs: number;
}
