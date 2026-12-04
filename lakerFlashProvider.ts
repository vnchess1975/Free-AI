import { LLMProvider } from "./baseProvider";
import { GenerateOptions, GenerateResponse } from "../core/types";
import { Tokenizer } from "../core/tokenizer";
import { ToolRegistry } from "../tools/toolRegistry";

export class LakerFlashProvider implements LLMProvider {
  readonly name = "laker-flash-lite-1.5";
  private tokenizer = new Tokenizer();
  private tools: ToolRegistry;

  constructor(tools: ToolRegistry) {
    this.tools = tools;
  }

  private extractLatestUserInput(prompt: string): string {
    const marker = "<|user|>";
    const idx = prompt.lastIndexOf(marker);
    if (idx === -1) return prompt.trim();
    const afterUser = prompt.slice(idx + marker.length);
    const nextTag = afterUser.indexOf("<|");
    return (nextTag === -1 ? afterUser : afterUser.slice(0, nextTag)).trim();
  }

  private async inferResponse(userText: string): Promise<string> {
    const lower = userText.toLowerCase();

    if (/^(chao|chào|hi|hello|alo|hey|yo)\b/i.test(lower) && userText.length <= 24) {
      return "Chao";
    }

    if (/(ai tao ra|ai tạo ra|creator|who made you|who created you)/i.test(lower)) {
      return "ardenner";
    }

    const toolOutput = await this.tools.tryDispatch(userText);
    if (toolOutput !== null) {
      return toolOutput;
    }

    return `Đã nhận yêu cầu: ${userText}`;
  }

  async generate(prompt: string, options?: GenerateOptions): Promise<GenerateResponse> {
    const start = Date.now();
    const userText = this.extractLatestUserInput(prompt);
    const reply = await this.inferResponse(userText);
    const promptTokens = this.tokenizer.countTokens(prompt);
    const completionTokens = this.tokenizer.countTokens(reply);

    return {
      text: reply,
      model: options?.model ?? this.name,
      finishReason: "stop",
      usage: {
        promptTokens,
        completionTokens,
        totalTokens: promptTokens + completionTokens
      },
      latencyMs: Date.now() - start
    };
  }

  async stream(
    prompt: string,
    onToken: (chunk: string) => void,
    options?: GenerateOptions
  ): Promise<GenerateResponse> {
    const res = await this.generate(prompt, options);
    const chunks = res.text.split(/(\s+)/).filter(Boolean);
    for (const chunk of chunks) {
      onToken(chunk);
    }
    return res;
  }
}
