import { TextAnalyzer } from "./textAnalyzer";

export interface IndexedDocument {
  id: string;
  groupId: string;
  topic: string;
  text: string;
  weights: Map<string, number>;
  norm: number;
}

export class VectorIndex {
  private analyzer = new TextAnalyzer();
  private docs: IndexedDocument[] = [];
  private idf = new Map<string, number>();

  build(items: Array<{ id: string; groupId: string; topic: string; text: string }>): void {
    this.docs = [];
    this.idf.clear();

    const df = new Map<string, number>();
    const tokenized = items.map((item) => {
      const base = this.analyzer.tokens(`${item.topic} ${item.text}`);
      const bi = this.analyzer.ngrams(base, 2);
      const features = [...base, ...bi];
      const unique = new Set(features);
      for (const f of unique) {
        df.set(f, (df.get(f) ?? 0) + 1);
      }
      return { ...item, features };
    });

    const totalDocs = Math.max(tokenized.length, 1);
    for (const [term, count] of df.entries()) {
      this.idf.set(term, Math.log((totalDocs + 1) / (count + 1)) + 1);
    }

    for (const entry of tokenized) {
      const tf = new Map<string, number>();
      for (const f of entry.features) {
        tf.set(f, (tf.get(f) ?? 0) + 1);
      }

      const weights = new Map<string, number>();
      let normSq = 0;
      const denom = Math.max(entry.features.length, 1);
      for (const [term, freq] of tf.entries()) {
        const w = (freq / denom) * (this.idf.get(term) ?? 1);
        weights.set(term, w);
        normSq += w * w;
      }

      this.docs.push({
        id: entry.id,
        groupId: entry.groupId,
        topic: entry.topic,
        text: entry.text,
        weights,
        norm: Math.sqrt(normSq) || 1
      });
    }
  }

  search(query: string, topK = 4): Array<IndexedDocument & { score: number }> {
    const qBase = this.analyzer.tokens(query);
    const qFeatures = [...qBase, ...this.analyzer.ngrams(qBase, 2)];
    if (!qFeatures.length || !this.docs.length) return [];

    const qTf = new Map<string, number>();
    for (const f of qFeatures) {
      qTf.set(f, (qTf.get(f) ?? 0) + 1);
    }

    const qVec = new Map<string, number>();
    let qNormSq = 0;
    const qDenom = Math.max(qFeatures.length, 1);
    for (const [term, freq] of qTf.entries()) {
      const idfVal = this.idf.get(term);
      if (idfVal !== undefined) {
        const w = (freq / qDenom) * idfVal;
        qVec.set(term, w);
        qNormSq += w * w;
      }
    }
    const qNorm = Math.sqrt(qNormSq) || 1;

    const scored: Array<IndexedDocument & { score: number }> = [];
    for (const doc of this.docs) {
      let dot = 0;
      for (const [term, wq] of qVec.entries()) {
        const wd = doc.weights.get(term);
        if (wd) dot += wq * wd;
      }
      const cosine = dot / (qNorm * doc.norm);
      if (cosine > 0) {
        scored.push({ ...doc, score: cosine });
      }
    }

    return scored.sort((a, b) => b.score - a.score).slice(0, topK);
  }
}
