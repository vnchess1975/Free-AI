import { KnowledgeBase } from "../knowledge/knowledgeBase";
import { NumericEvaluator } from "../knowledge/numericEvaluator";
import { Retriever } from "../retrieval/retriever";
import { ResponseComposer } from "../synthesis/responseComposer";
import { SessionStore } from "../memory/sessionStore";
import { TextAnalyzer } from "../core/textAnalyzer";
import { EngineAnswer } from "../core/types";

export class CoordinatorAgent {
  private kb: KnowledgeBase;
  private numeric: NumericEvaluator;
  private retriever: Retriever;
  private composer: ResponseComposer;
  private store: SessionStore;
  private analyzer: TextAnalyzer;

  constructor(kb = new KnowledgeBase()) {
    this.kb = kb;
    this.numeric = new NumericEvaluator();
    this.retriever = new Retriever(this.kb);
    this.composer = new ResponseComposer();
    this.store = new SessionStore();
    this.analyzer = new TextAnalyzer();
  }

  ask(sessionId: string, query: string): EngineAnswer {
    const start = Date.now();
    this.store.append(sessionId, "user", query);

    const norm = this.analyzer.normalize(query);
    const followUpMath = /^(giai cau tren|tinh cau tren|lam cau tren|giai di|tinh di)$/.test(norm);
    const targetMathQuery = followUpMath ? this.store.getPreviousUserTurn(sessionId) : query;
    const calcResult = this.numeric.evaluateExpression(targetMathQuery);

    if (calcResult) {
      this.store.append(sessionId, "assistant", calcResult);
      return {
        text: calcResult,
        matchedTopics: ["phep tinh"],
        usedDynamicComposer: false,
        latencyMs: Date.now() - start,
      };
    }

    const passages = this.retriever.retrieve(query);
    const composed = this.composer.compose(query, passages);
    this.store.append(sessionId, "assistant", composed.text);

    return {
      text: composed.text,
      matchedTopics: composed.topics,
      usedDynamicComposer: composed.dynamic,
      latencyMs: Date.now() - start,
    };
  }
}
