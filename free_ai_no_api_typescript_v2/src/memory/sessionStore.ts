import { ConversationTurn } from "../core/types";

export class SessionStore {
  private sessions = new Map<string, ConversationTurn[]>();
  private readonly maxTurns: number;

  constructor(maxTurns = 40) {
    this.maxTurns = maxTurns;
  }

  append(sessionId: string, role: "user" | "assistant", text: string): void {
    const list = this.sessions.get(sessionId) ?? [];
    list.push({ role, text, timestamp: Date.now() });
    if (list.length > this.maxTurns) {
      list.splice(0, list.length - this.maxTurns);
    }
    this.sessions.set(sessionId, list);
  }

  getTurns(sessionId: string): ConversationTurn[] {
    return [...(this.sessions.get(sessionId) ?? [])];
  }

  getPreviousUserTurn(sessionId: string): string {
    const turns = this.sessions.get(sessionId) ?? [];
    for (let i = turns.length - 2; i >= 0; i--) {
      if (turns[i].role === "user") return turns[i].text;
    }
    return "";
  }
}
