import { GenerateOptions, GenerateResponse } from "../core/types";

export interface LLMProvider {
  readonly name: string;
  generate(prompt: string, options?: GenerateOptions): Promise<GenerateResponse>;
  stream(
    prompt: string,
    onToken: (chunk: string) => void,
    options?: GenerateOptions
  ): Promise<GenerateResponse>;
}
