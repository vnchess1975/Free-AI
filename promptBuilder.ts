import { ChatMessage } from "./types";
import { Tokenizer } from "./tokenizer";

export class PromptBuilder {
  private tokenizer: Tokenizer;

  constructor(tokenizer = new Tokenizer()) {
    this.tokenizer = tokenizer;
  }

  buildPrompt(messages: ChatMessage[], systemPrompt?: string, maxContextTokens = 16384): string {
    const sections: string[] = [];
    let usedTokens = 0;

    if (systemPrompt) {
      const sysBlock = `<|system|>\n${systemPrompt.trim()}`;
      usedTokens += this.tokenizer.countTokens(sysBlock);
      sections.push(sysBlock);
    }

    const selected: string[] = [];
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      const block = `<|${msg.role}|>\n${msg.content}`;
      const cost = this.tokenizer.countTokens(block);
      if (usedTokens + cost > maxContextTokens) break;
      usedTokens += cost;
      selected.unshift(block);
    }

    sections.push(...selected, "<|assistant|>");
    return sections.join("\n\n");
  }
}
