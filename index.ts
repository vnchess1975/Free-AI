import { ToolRegistry } from "./tools/toolRegistry";
import { registerBuiltinTools } from "./tools/builtinTools";
import { LakerFlashProvider } from "./providers/lakerFlashProvider";
import { OrchestratorAgent } from "./agents/orchestratorAgent";

export * from "./core/types";
export * from "./core/tokenizer";
export * from "./core/promptBuilder";
export * from "./core/attentionScorer";
export * from "./providers/baseProvider";
export * from "./providers/lakerFlashProvider";
export * from "./tools/toolRegistry";
export * from "./tools/builtinTools";
export * from "./memory/conversationStore";
export * from "./agents/plannerAgent";
export * from "./agents/orchestratorAgent";

export function createFreeAiEngine(): OrchestratorAgent {
  const registry = new ToolRegistry();
  registerBuiltinTools(registry);
  const provider = new LakerFlashProvider(registry);
  return new OrchestratorAgent(provider);
}

if (require.main === module) {
  (async () => {
    const engine = createFreeAiEngine();
    const res = await engine.chat("default", "125 * 8");
    console.log(res);
  })();
}
