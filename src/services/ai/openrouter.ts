import { buildPrompt } from '@/services/ai/prompt-builder';
import { validateResponse, logValidationWarnings } from '@/services/ai/response-validator';
import type { AIProvider, AdvisorResponse, WealthContext } from '@/services/ai/types';

export class OpenRouterProvider implements AIProvider {
  readonly name = 'openrouter';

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

    console.info(`[OpenRouter] Invoking model=${this.modelId} customer=${context.customerId}`);

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Nexora WealthOS',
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
      throw new Error(`OpenRouter API failed (${response.status}): ${errText.slice(0, 150)}`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const rawText = String(payload.choices?.[0]?.message?.content ?? '').trim();
    const { valid, sanitized, warnings } = validateResponse(rawText);
    const latencyMs = Date.now() - startMs;

    logValidationWarnings('openrouter', warnings, latencyMs);

    if (!valid || !sanitized) {
      throw new Error(`[OpenRouter] Invalid response after ${latencyMs}ms`);
    }

    console.info(`[OpenRouter] ✓ ${sanitized.split(' ').length} words in ${latencyMs}ms`);

    return {
      answer: sanitized,
      provider: 'openai', // Map to existing openai union key to avoid type conflicts
      latencyMs,
      modelId: this.modelId,
    };
  }
}

/**
 * Creates an OpenRouterProvider if the API key is configured.
 */
export function createOpenRouterProvider(): OpenRouterProvider | null {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const modelId = process.env.OPENROUTER_MODEL_ID || 'z-ai/glm-5.2';

  if (!apiKey) {
    console.info('[OpenRouter] Skipped — missing env var: OPENROUTER_API_KEY');
    return null;
  }

  return new OpenRouterProvider(apiKey, modelId);
}
export default OpenRouterProvider;
