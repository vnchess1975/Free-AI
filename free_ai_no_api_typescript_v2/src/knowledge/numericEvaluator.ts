import { TextAnalyzer } from "../core/textAnalyzer";

export class NumericEvaluator {
  private analyzer = new TextAnalyzer();

  evaluateExpression(rawInput: string): string | null {
    const trimmed = (rawInput || "").trim();
    if (!trimmed) return null;

    const bigPair = trimmed.match(/(\d[\d\s]*)\s*([+\-*/x])\s*(\d[\d\s]*)/i);
    if (bigPair) {
      const leftStr = bigPair[1].replace(/\s+/g, "");
      const op = bigPair[2].toLowerCase();
      const rightStr = bigPair[3].replace(/\s+/g, "");
      if (/^\d+$/.test(leftStr) && /^\d+$/.test(rightStr)) {
        const a = BigInt(leftStr);
        const b = BigInt(rightStr);
        if (op === "+") return `${leftStr} + ${rightStr} = ${(a + b).toString()}`;
        if (op === "-") return `${leftStr} - ${rightStr} = ${(a - b).toString()}`;
        if (op === "*" || op === "x") return `${leftStr} * ${rightStr} = ${(a * b).toString()}`;
        if (op === "/") {
          if (b === 0n) return "Khong the chia cho 0.";
          const q = a / b;
          const r = a % b;
          return r === 0n ? `${leftStr} / ${rightStr} = ${q.toString()}` : `${leftStr} / ${rightStr} = ${q.toString()} (du ${r.toString()})`;
        }
      }
    }

    const norm = this.analyzer.normalize(trimmed);
    const exprMatch = norm.match(/[-+/*().\d\s]{3,}/);
    if (!exprMatch) return null;

    const candidate = exprMatch[0].trim();
    if (!/\d/.test(candidate) || !/[-+/*]/.test(candidate)) return null;
    if (!/^[-+/*().\d\s]+$/.test(candidate)) return null;

    try {
      const value = Function(`"use strict"; return (${candidate});`)();
      if (typeof value === "number" && Number.isFinite(value)) {
        const formatted = Number.isInteger(value) ? String(value) : String(Number(value.toFixed(6)));
        return `${candidate.replace(/\s+/g, "")} = ${formatted}`;
      }
    } catch {
      return null;
    }
    return null;
  }
}
