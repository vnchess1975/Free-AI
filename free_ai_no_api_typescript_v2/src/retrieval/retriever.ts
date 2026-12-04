import { KnowledgeBase } from "../knowledge/knowledgeBase";
import { VectorIndex } from "../core/vectorIndex";
import { TextAnalyzer } from "../core/textAnalyzer";
import { ScoredPassage } from "../core/types";

export class Retriever {
  private index = new VectorIndex();
  private analyzer = new TextAnalyzer();
  private kb: KnowledgeBase;

  constructor(kb: KnowledgeBase) {
    this.kb = kb;
    this.rebuildIndex();
  }

  rebuildIndex(): void {
    const docs: Array<{ id: string; groupId: string; topic: string; text: string }> = [];
    for (const entry of this.kb.getEntries()) {
      const tagSummary = entry.tags.join(" ");
      entry.facts.forEach((fact, idx) => {
        docs.push({
          id: `${entry.id}_${idx}`,
          groupId: entry.id,
          topic: entry.topic,
          text: `${tagSummary} ${fact}`,
        });
      });
    }
    this.index.build(docs);
  }

  retrieve(query: string, minScore = 0.14, limit = 4): ScoredPassage[] {
    const normQuery = this.analyzer.normalize(query);
    const hits = this.index.search(query, limit * 2);
    const entriesById = new Map(this.kb.getEntries().map((e) => [e.id, e]));

    const results: ScoredPassage[] = [];
    for (const hit of hits) {
      const entry = entriesById.get(hit.groupId);
      const factIndex = Number(hit.id.split("_").pop() ?? 0);
      const originalFact = entry?.facts[factIndex] ?? hit.text;

      let boost = 0;
      if (entry) {
        for (const tag of entry.tags) {
          const cleanTag = this.analyzer.normalize(tag);
          if (cleanTag && normQuery.includes(cleanTag)) {
            boost += 0.25;
          }
        }
      }

      const finalScore = Math.min(1, hit.score + boost);
      if (finalScore >= minScore) {
        results.push({
          entryId: hit.groupId,
          topic: hit.topic,
          fact: originalFact,
          score: finalScore,
        });
      }
    }

    return results.sort((a, b) => b.score - a.score).slice(0, limit);
  }
}
