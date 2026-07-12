/**
 * AI Service — Fallback Provider
 *
 * Implements AIProvider using the existing Gemini / OpenAI / HuggingFace chain.
 * Used when Bedrock is not configured or all Bedrock retries fail.
 *
 * The provider chain mirrors the original route.ts logic, now properly
 * encapsulated behind the AIProvider interface.
 */

import { GoogleGenAI } from '@google/genai';
import OpenAI from 'openai';

import {
  buildPrompt,
  formatForGemini,
  formatForOpenAI,
} from '@/services/ai/prompt-builder';
import { logValidationWarnings, validateResponse } from '@/services/ai/response-validator';
import type {
  AdvisorResponse,
  AIProvider,
  FallbackProviderConfig,
  WealthContext,
} from '@/services/ai/types';

export class FallbackProvider implements AIProvider {
  readonly name = 'fallback';
  private readonly config: FallbackProviderConfig;

  constructor(config: FallbackProviderConfig) {
    this.config = config;
  }

  async generateResponse(context: WealthContext): Promise<AdvisorResponse> {
    const startMs = Date.now();
    const { systemPrompt, messages } = buildPrompt(context);

    // ── 1. Gemini ──────────────────────────────────────────────
    if (this.config.geminiApiKey) {
      try {
        const contents = formatForGemini(messages);
        const ai = new GoogleGenAI({ apiKey: this.config.geminiApiKey });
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
        if (valid && sanitized) {
          console.info(`[Fallback:Gemini] ✓ ${latencyMs}ms`);
          return { answer: sanitized, provider: 'gemini', latencyMs };
        }
      } catch (err) {
        console.warn('[Fallback:Gemini] failed:', (err as Error).message?.slice(0, 120));
      }
    }

    // ── 2. OpenAI ──────────────────────────────────────────────
    if (this.config.openaiApiKey) {
      try {
        const client = new OpenAI({ apiKey: this.config.openaiApiKey });
        const openaiMessages = formatForOpenAI(systemPrompt, messages);
        const completion = await client.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: openaiMessages,
          temperature: 0.6,
          max_tokens: 1024,
        });
        const raw = completion.choices[0]?.message?.content?.trim() ?? '';
        const { valid, sanitized, warnings } = validateResponse(raw);
        const latencyMs = Date.now() - startMs;
        logValidationWarnings('openai', warnings, latencyMs);
        if (valid && sanitized) {
          console.info(`[Fallback:OpenAI] ✓ ${latencyMs}ms`);
          return { answer: sanitized, provider: 'openai', latencyMs };
        }
      } catch (err) {
        console.warn('[Fallback:OpenAI] failed:', (err as Error).message?.slice(0, 120));
      }
    }

    // ── 3. HuggingFace (free) ──────────────────────────────────
    if (this.config.hfToken) {
      try {
        const hfClient = new OpenAI({
          apiKey: this.config.hfToken,
          baseURL: 'https://router.huggingface.co/hf-inference/v1',
        });
        const hfMessages = formatForOpenAI(systemPrompt, messages);
        const completion = await hfClient.chat.completions.create({
          model: 'meta-llama/Meta-Llama-3.1-8B-Instruct',
          messages: hfMessages,
          max_tokens: 512,
          temperature: 0.6,
        });
        const raw = completion.choices[0]?.message?.content?.trim() ?? '';
        const { valid, sanitized, warnings } = validateResponse(raw);
        const latencyMs = Date.now() - startMs;
        logValidationWarnings('huggingface', warnings, latencyMs);
        if (valid && sanitized) {
          console.info(`[Fallback:HuggingFace] ✓ ${latencyMs}ms`);
          return { answer: sanitized, provider: 'huggingface', latencyMs };
        }
      } catch (err) {
        console.warn('[Fallback:HuggingFace] failed:', (err as Error).message?.slice(0, 200));
      }
    }

    const latencyMs = Date.now() - startMs;
    throw new Error(`All fallback providers exhausted after ${latencyMs}ms`);
  }
}

// ─── Factory ─────────────────────────────────────────────────────

export function createFallbackProvider(): FallbackProvider {
  return new FallbackProvider({
    geminiApiKey: process.env.GEMINI_API_KEY,
    openaiApiKey: process.env.OPENAI_API_KEY,
    hfToken: process.env.HF_TOKEN,
  });
}
