export class TextAnalyzer {
  normalize(input: string): string {
    return (input || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9+\-*/().\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  tokens(input: string): string[] {
    const norm = this.normalize(input);
    return norm ? norm.split(" ") : [];
  }

  ngrams(tokens: string[], n = 2): string[] {
    if (tokens.length < n) return tokens;
    const out: string[] = [];
    for (let i = 0; i <= tokens.length - n; i++) {
      out.push(tokens.slice(i, i + n).join(" "));
    }
    return out;
  }
}
