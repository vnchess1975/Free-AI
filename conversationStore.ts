import { ChatMessage, Role } from "../core/types";

export class ConversationStore {
  private sessions = new Map<string, ChatMessage[]>();

  append(sessionId: string, role: Role, content: string): ChatMessage {
    const list = this.sessions.get(sessionId) ?? [];
    const entry: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      role,
      content,
      timestamp: Date.now()
    };
    list.push(entry);
    this.sessions.set(sessionId, list);
    return entry;
  }

  getHistory(sessionId: string): ChatMessage[] {
    return [...(this.sessions.get(sessionId) ?? [])];
  }

  clear(sessionId: string): void {
    this.sessions.delete(sessionId);
  }
}
