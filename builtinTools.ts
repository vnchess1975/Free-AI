import { ToolRegistry } from "./toolRegistry";

export function registerBuiltinTools(registry: ToolRegistry): void {
  registry.register({
    name: "math_eval",
    description: "Evaluates arithmetic and large integer expressions",
    execute: (expr: string) => {
      const cleaned = expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/\^/g, "**");
      const bigMatch = cleaned.match(/^\s*(\d+)\s*([+\-*/])\s*(\d+)\s*$/);
      if (bigMatch) {
        const a = BigInt(bigMatch[1]);
        const op = bigMatch[2];
        const b = BigInt(bigMatch[3]);
        if (op === "+") return `${a} + ${b} = ${(a + b).toString()}`;
        if (op === "-") return `${a} - ${b} = ${(a - b).toString()}`;
        if (op === "*") return `${a} * ${b} = ${(a * b).toString()}`;
        if (op === "/") {
          if (b === 0n) return "Không thể chia cho 0.";
          const q = a / b;
          const r = a % b;
          return r === 0n ? `${a} / ${b} = ${q}` : `${a} / ${b} = ${q} (dư ${r})`;
        }
      }
      try {
        const val = Function(`"use strict"; return (${cleaned});`)();
        if (typeof val === "number" && Number.isFinite(val)) {
          return `${expr.trim()} = ${Number.isInteger(val) ? val : Number(val.toFixed(6))}`;
        }
      } catch {
        return "Biểu thức không hợp lệ.";
      }
      return "Không tính được biểu thức.";
    }
  });

  registry.register({
    name: "unit_convert",
    description: "Converts length and mass units",
    execute: (raw: string) => {
      const m = raw
        .trim()
        .match(/^(-?\d+(?:[.,]\d+)?)\s*(km|m|cm|mm|kg|g)\s*(?:to|sang|->|=|ra)\s*(km|m|cm|mm|kg|g)$/i);
      if (!m) return "Định dạng đơn vị không hợp lệ.";
      const val = parseFloat(m[1].replace(",", "."));
      const from = m[2].toLowerCase();
      const to = m[3].toLowerCase();
      const factors: Record<string, number> = {
        km: 1000,
        m: 1,
        cm: 0.01,
        mm: 0.001,
        kg: 1000,
        g: 1
      };
      const out = (val * factors[from]) / factors[to];
      return `${val} ${from} = ${Number(out.toFixed(6))} ${to}`;
    }
  });

  registry.register({
    name: "text_transform",
    description: "Transforms text case, reverses text, or counts words",
    execute: (raw: string) => {
      const rev = raw.match(/^(?:dao chu|đảo chữ)[:\s-]+(.+)$/i);
      if (rev) return [...rev[1].trim()].reverse().join("");
      const up = raw.match(/^(?:viet hoa|viết hoa)[:\s-]+(.+)$/i);
      if (up) return up[1].trim().toUpperCase();
      const lo = raw.match(/^(?:viet thuong|viết thường)[:\s-]+(.+)$/i);
      if (lo) return lo[1].trim().toLowerCase();
      const cnt = raw.match(/^(?:dem tu|đếm từ)[:\s-]+(.+)$/i);
      if (cnt) {
        const s = cnt[1].trim();
        const words = s ? s.split(/\s+/).length : 0;
        return `${words} từ, ${s.length} ký tự.`;
      }
      return raw;
    }
  });
}
