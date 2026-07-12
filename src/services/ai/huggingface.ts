import OpenAI from 'openai';
import { buildPrompt, formatForOpenAI } from '@/services/ai/prompt-builder';
import { validateResponse, logValidationWarnings } from '@/services/ai/response-validator';
import type { AIProvider, AdvisorResponse, WealthContext } from '@/services/ai/types';

export class HuggingFaceProvider implements AIProvider {
  readonly name = 'huggingface';
  private readonly token: string;
  private readonly client: OpenAI;

  constructor(token: string) {
    this.token = token;
    this.client = new OpenAI({
      apiKey: token,
      baseURL: 'https://router.huggingface.co/hf-inference/v1',
    });
  }

  async generateResponse(context: WealthContext): Promise<AdvisorResponse> {
    const startMs = Date.now();
    const { systemPrompt, messages } = buildPrompt(context);
    const hfMessages = formatForOpenAI(systemPrompt, messages);

    console.info(`[HuggingFace] Invoking model=meta-llama/Meta-Llama-3.1-8B-Instruct customer=${context.customerId}`);

    const completion = await this.client.chat.completions.create({
      model: 'meta-llama/Meta-Llama-3.1-8B-Instruct',
      messages: hfMessages,
      max_tokens: 512,
      temperature: 0.6,
    });

    const raw = completion.choices[0]?.message?.content?.trim() ?? '';
    const { valid, sanitized, warnings } = validateResponse(raw);
    const latencyMs = Date.now() - startMs;

    logValidationWarnings('huggingface', warnings, latencyMs);

    if (!valid || !sanitized) {
      throw new Error(`[HuggingFace] Invalid response after ${latencyMs}ms`);
    }

    console.info(`[HuggingFace] ✓ ${sanitized.split(' ').length} words in ${latencyMs}ms`);

    return {
      answer: sanitized,
      provider: 'huggingface',
      latencyMs,
    };
  }
}

export function createHuggingFaceProvider(): HuggingFaceProvider | null {
  const token = process.env.HF_TOKEN;
  if (!token) {
    console.info('[HuggingFace] Skipped — missing env var: HF_TOKEN');
    return null;
  }
  return new HuggingFaceProvider(token);
}
export default HuggingFaceProvider;
