import { KnowledgeBase } from "./knowledge/knowledgeBase";
import { CoordinatorAgent } from "./agents/coordinatorAgent";

export * from "./core/types";
export * from "./core/textAnalyzer";
export * from "./core/vectorIndex";
export * from "./knowledge/knowledgeBase";
export * from "./knowledge/numericEvaluator";
export * from "./retrieval/retriever";
export * from "./synthesis/responseComposer";
export * from "./memory/sessionStore";
export * from "./agents/coordinatorAgent";

export function createZeroApiEngine(): CoordinatorAgent {
  return new CoordinatorAgent(new KnowledgeBase());
}

if (require.main === module) {
  const engine = createZeroApiEngine();
  console.log(engine.ask("s1", "Chao"));
  console.log(engine.ask("s1", "bi lac trong rung gap thu du thi lam sao"));
  console.log(engine.ask("s1", "48 * 25"));
}
