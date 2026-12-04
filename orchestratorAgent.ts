import { LLMProvider } from "../providers/baseProvider";
import { PromptBuilder } from "../core/promptBuilder";
import { ConversationStore } from "../memory/conversationStore";
import { PlannerAgent } from "./plannerAgent";
import { GenerateOptions, GenerateResponse } from "../core/types";

export class OrchestratorAgent {
  private provider: LLMProvider;
  private promptBuilder = new PromptBuilder();
  private store = new ConversationStore();
  private planner = new PlannerAgent();

  constructor(provider: LLMProvider) {
    this.provider = provider;
  }

  async chat(sessionId: string, userInput: string, options?: GenerateOptions): Promise<GenerateResponse> {
    this.store.append(sessionId, "user", userInput);
    const plan = this.planner.plan(userInput);

    if (plan.route === "safety_alert") {
      const alertReply =
        "Nếu đang gặp tình huống nguy hiểm: gọi ngay 113 / 112 / 111, giữ bình tĩnh và gửi vị trí cho người thân.";
      this.store.append(sessionId, "assistant", alertReply);
      return {
        text: alertReply,
        model: this.provider.name,
        finishReason: "stop",
        usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        latencyMs: 1
      };
    }

    const history = this.store.getHistory(sessionId);
    const prompt = this.promptBuilder.buildPrompt(history, options?.systemPrompt);
    const response = await this.provider.generate(prompt, options);
    this.store.append(sessionId, "assistant", response.text);
    return response;
  }
}
