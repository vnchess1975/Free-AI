import { AttentionScorer } from "../core/attentionScorer";

export interface ExecutionPlan {
  route: "direct_chat" | "tool_execution" | "safety_alert";
  confidence: number;
}

export class PlannerAgent {
  private scorer = new AttentionScorer();

  plan(userInput: string): ExecutionPlan {
    const urgentScore = this.scorer.computeSimilarity(
      userInput,
      "lac rung thu du bat coc nguy hiem cuu"
    );
    if (urgentScore >= 0.35) {
      return { route: "safety_alert", confidence: urgentScore };
    }

    if (/[0-9+\-*/×÷^]/.test(userInput) || /^(dao chu|đảo chữ|viet hoa|viết hoa|dem tu|đếm từ)/i.test(userInput.trim())) {
      return { route: "tool_execution", confidence: 0.9 };
    }

    return { route: "direct_chat", confidence: 0.8 };
  }
}
