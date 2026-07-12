/**
 * AI Service — Gateway
 *
 * The single public surface for all AI inference in the application.
 * The route.ts calls ONLY this function — never a provider directly.
 *
 * Provider selection:
 *   1. Amazon Bedrock (primary — if BEDROCK_REGION + BEDROCK_MODEL_ID + AWS credentials are set)
 *   2. Fallback chain (Gemini → OpenAI → HuggingFace)
 *
 * The gateway is designed to be future-proof:
 *   - Add a new provider by creating a class implementing AIProvider
 *   - Register it in the chain below — no other files change
 */

import { createBedrockProvider } from '@/services/ai/bedrock';
import { createOpenRouterProvider } from '@/services/ai/openrouter';
import { createGeminiProvider } from '@/services/ai/gemini';
import { createOpenAIProvider } from '@/services/ai/openai';
import { createHuggingFaceProvider } from '@/services/ai/huggingface';
import { createPerplexityProvider } from '@/services/ai/perplexity';
import type { AdvisorResponse, AIProvider, WealthContext } from '@/services/ai/types';

// ─── Provider chain builder ──────────────────────────────────────

/**
 * Builds the ordered list of providers to try.
 * Prioritizes Gemini → OpenAI → OpenRouter → Perplexity → HuggingFace → Bedrock.
 */
function buildProviderChain(): AIProvider[] {
  const chain: AIProvider[] = [];

  const gemini = createGeminiProvider();
  if (gemini) chain.push(gemini);

  const openai = createOpenAIProvider();
  if (openai) chain.push(openai);

  const openrouter = createOpenRouterProvider();
  if (openrouter) chain.push(openrouter);

  const perplexity = createPerplexityProvider();
  if (perplexity) chain.push(perplexity);

  const hf = createHuggingFaceProvider();
  if (hf) chain.push(hf);

  const bedrock = createBedrockProvider();
  if (bedrock) chain.push(bedrock);

  const names = chain.map((p) => p.name).join(' → ');
  console.info(`[Gateway] Resilient Provider chain: ${names || 'None configured'}`);

  return chain;
}

// ─── Gateway ────────────────────────────────────────────────────

/**
 * Main entry point for all advisory AI calls.
 *
 * Tries each provider in order. If a provider throws, logs the error
 * and tries the next. Returns the first successful AdvisorResponse.
 *
 * Throws only if every provider in the chain has failed.
 */
export async function getAdvisoryResponse(context: WealthContext): Promise<AdvisorResponse> {
  const chain = buildProviderChain();
  const errors: string[] = [];

  for (const provider of chain) {
    try {
      const response = await provider.generateResponse(context);
      console.info(
        `[Gateway] ✓ Served by ${response.provider} in ${response.latencyMs}ms` +
          (response.modelId ? ` (${response.modelId})` : ''),
      );
      return response;
    } catch (error) {
      const msg = (error as Error).message ?? String(error);
      errors.push(`${provider.name}: ${msg.slice(0, 150)}`);
      console.warn(`[Gateway] Provider "${provider.name}" failed — trying next.`, msg.slice(0, 150));
    }
  }

  // All providers exhausted
  console.error('[Gateway] All providers failed:', errors);
  throw new Error('All AI providers unavailable: ' + errors.join(' | '));
}
