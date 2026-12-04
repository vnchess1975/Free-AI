export class Tokenizer {
  private readonly charsPerToken: number;

  constructor(charsPerToken = 3.8) {
    this.charsPerToken = charsPerToken;
  }

  encode(text: string): string[] {
    if (!text) return [];
    return text
      .trim()
      .split(/(\s+|[.,!?;:()\[\]{}"'+\-*/=])/)
      .filter((part) => part.length > 0 && !/^\s+$/.test(part));
  }

  countTokens(text: string): number {
    if (!text) return 0;
    const pieces = this.encode(text);
    const charEstimate = Math.ceil(text.length / this.charsPerToken);
    return Math.max(pieces.length, charEstimate);
  }

  truncateToTokenLimit(text: string, maxTokens: number): string {
    if (this.countTokens(text) <= maxTokens) return text;
    const approxChars = Math.max(1, Math.floor(maxTokens * this.charsPerToken));
    return text.slice(0, approxChars) + "...";
  }
}
