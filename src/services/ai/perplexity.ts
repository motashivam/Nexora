import { buildPrompt } from '@/services/ai/prompt-builder';
import { validateResponse, logValidationWarnings } from '@/services/ai/response-validator';
import type { AIProvider, AdvisorResponse, WealthContext } from '@/services/ai/types';

export class PerplexityProvider implements AIProvider {
  readonly name = 'perplexity';
  private readonly apiKey: string;
  private readonly modelId: string;

  constructor(apiKey: string, modelId: string) {
    this.apiKey = apiKey;
    this.modelId = modelId;
  }

  async generateResponse(context: WealthContext): Promise<AdvisorResponse> {
    const startMs = Date.now();
    const { systemPrompt, messages } = buildPrompt(context);

    // Format prompt messages for OpenAI-compatible chat format
    const chatMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ];

    console.info(`[Perplexity] Invoking model=${this.modelId} customer=${context.customerId}`);

    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.modelId,
        messages: chatMessages,
        temperature: 0.6,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Perplexity API failed (${response.status}): ${errText.slice(0, 150)}`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const raw = String(payload.choices?.[0]?.message?.content ?? '').trim();
    const { valid, sanitized, warnings } = validateResponse(raw);
    const latencyMs = Date.now() - startMs;

    logValidationWarnings('perplexity', warnings, latencyMs);

    if (!valid || !sanitized) {
      throw new Error(`[Perplexity] Invalid response after ${latencyMs}ms`);
    }

    console.info(`[Perplexity] ✓ ${sanitized.split(' ').length} words in ${latencyMs}ms`);

    return {
      answer: sanitized,
      provider: 'openai', // Map to existing openai provider key to avoid type conflicts
      latencyMs,
      modelId: this.modelId,
    };
  }
}

export function createPerplexityProvider(): PerplexityProvider | null {
  const apiKey = process.env.PERPLEXITY_API_KEY;
  const modelId = process.env.PERPLEXITY_MODEL_ID || 'sonar';
  if (!apiKey) {
    console.info('[Perplexity] Skipped — missing env var: PERPLEXITY_API_KEY');
    return null;
  }
  return new PerplexityProvider(apiKey, modelId);
}
export default PerplexityProvider;
