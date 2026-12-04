import { ToolDefinition } from "../core/types";

export class ToolRegistry {
  private tools = new Map<string, ToolDefinition>();

  register(tool: ToolDefinition): void {
    this.tools.set(tool.name, tool);
  }

  list(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }

  async tryDispatch(input: string): Promise<string | null> {
    const trimmed = input.trim();
    if (!trimmed) return null;

    if (/^[0-9+\-*/().\s×÷^]+$/.test(trimmed) && /\d/.test(trimmed) && /[+\-*/×÷^]/.test(trimmed)) {
      const mathTool = this.tools.get("math_eval");
      if (mathTool) return await mathTool.execute(trimmed);
    }

    if (/^-?\d+(?:[.,]\d+)?\s*(km|m|cm|mm|kg|g)\s*(?:to|sang|->|=|ra)\s*(km|m|cm|mm|kg|g)$/i.test(trimmed)) {
      const unitTool = this.tools.get("unit_convert");
      if (unitTool) return await unitTool.execute(trimmed);
    }

    if (/^(?:dao chu|đảo chữ|viet hoa|viết hoa|viet thuong|viết thường|dem tu|đếm từ)[:\s-]+/i.test(trimmed)) {
      const textTool = this.tools.get("text_transform");
      if (textTool) return await textTool.execute(trimmed);
    }

    return null;
  }
}
