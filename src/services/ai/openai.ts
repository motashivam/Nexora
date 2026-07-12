import OpenAI from 'openai';
import { buildPrompt, formatForOpenAI } from '@/services/ai/prompt-builder';
import { validateResponse, logValidationWarnings } from '@/services/ai/response-validator';
import type { AIProvider, AdvisorResponse, WealthContext } from '@/services/ai/types';

export class OpenAIProvider implements AIProvider {
  readonly name = 'openai';
  private readonly apiKey: string;
  private readonly client: OpenAI;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.client = new OpenAI({ apiKey });
  }

  async generateResponse(context: WealthContext): Promise<AdvisorResponse> {
    const startMs = Date.now();
    const { systemPrompt, messages } = buildPrompt(context);
    const openaiMessages = formatForOpenAI(systemPrompt, messages);

    console.info(`[OpenAI] Invoking model=gpt-4o-mini customer=${context.customerId}`);

    const completion = await this.client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: openaiMessages,
      temperature: 0.6,
      max_tokens: 1024,
    });

    const raw = completion.choices[0]?.message?.content?.trim() ?? '';
    const { valid, sanitized, warnings } = validateResponse(raw);
    const latencyMs = Date.now() - startMs;

    logValidationWarnings('openai', warnings, latencyMs);

    if (!valid || !sanitized) {
      throw new Error(`[OpenAI] Invalid response after ${latencyMs}ms`);
    }

    console.info(`[OpenAI] ✓ ${sanitized.split(' ').length} words in ${latencyMs}ms`);

    return {
      answer: sanitized,
      provider: 'openai',
      latencyMs,
    };
  }
}

export function createOpenAIProvider(): OpenAIProvider | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.info('[OpenAI] Skipped — missing env var: OPENAI_API_KEY');
    return null;
  }
  return new OpenAIProvider(apiKey);
}
export default OpenAIProvider;
