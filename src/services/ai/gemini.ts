import { GoogleGenAI } from '@google/genai';
import { buildPrompt, formatForGemini } from '@/services/ai/prompt-builder';
import { validateResponse, logValidationWarnings } from '@/services/ai/response-validator';
import type { AIProvider, AdvisorResponse, WealthContext } from '@/services/ai/types';

export class GeminiProvider implements AIProvider {
  readonly name = 'gemini';
  private readonly apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generateResponse(context: WealthContext): Promise<AdvisorResponse> {
    const startMs = Date.now();
    const { systemPrompt, messages } = buildPrompt(context);
    const contents = formatForGemini(messages);

    console.info(`[Gemini] Invoking model=gemini-2.5-flash customer=${context.customerId}`);

    const ai = new GoogleGenAI({ apiKey: this.apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.6,
        maxOutputTokens: 1024,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    const raw = response.text?.trim() ?? '';
    const { valid, sanitized, warnings } = validateResponse(raw);
    const latencyMs = Date.now() - startMs;

    logValidationWarnings('gemini', warnings, latencyMs);

    if (!valid || !sanitized) {
      throw new Error(`[Gemini] Invalid response after ${latencyMs}ms`);
    }

    console.info(`[Gemini] ✓ ${sanitized.split(' ').length} words in ${latencyMs}ms`);

    return {
      answer: sanitized,
      provider: 'gemini',
      latencyMs,
    };
  }
}

export function createGeminiProvider(): GeminiProvider | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.info('[Gemini] Skipped — missing env var: GEMINI_API_KEY');
    return null;
  }
  return new GeminiProvider(apiKey);
}
export default GeminiProvider;
