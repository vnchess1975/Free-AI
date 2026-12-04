export class AttentionScorer {
  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean);
  }

  computeSimilarity(query: string, candidate: string): number {
    const qTokens = this.tokenize(query);
    const cTokens = this.tokenize(candidate);
    if (!qTokens.length || !cTokens.length) return 0;

    const qFreq = new Map<string, number>();
    const cFreq = new Map<string, number>();
    for (const t of qTokens) qFreq.set(t, (qFreq.get(t) ?? 0) + 1);
    for (const t of cTokens) cFreq.set(t, (cFreq.get(t) ?? 0) + 1);

    let dot = 0;
    let normQ = 0;
    let normC = 0;

    for (const [term, wq] of qFreq.entries()) {
      normQ += wq * wq;
      const wc = cFreq.get(term);
      if (wc) dot += wq * wc;
    }
    for (const wc of cFreq.values()) {
      normC += wc * wc;
    }

    if (normQ === 0 || normC === 0) return 0;
    return dot / (Math.sqrt(normQ) * Math.sqrt(normC));
  }

  rankCandidates(query: string, candidates: string[]): Array<{ text: string; score: number }> {
    return candidates
      .map((text) => ({ text, score: this.computeSimilarity(query, text) }))
      .sort((a, b) => b.score - a.score);
  }
}
