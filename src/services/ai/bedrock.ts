/**
 * AI Service — Amazon Bedrock Provider
 *
 * Implements AIProvider using AWS SDK v3 (BedrockRuntimeClient).
 * Supports Claude, Llama, and Amazon Nova model families.
 * Authenticates via environment variables only — never hardcoded credentials.
 *
 * Retry strategy: exponential backoff — 1s, 2s, 4s (3 attempts total).
 * Timeout: configurable via BedrockConfig.timeoutMs (default 30s).
 */

import {
  BedrockRuntimeClient,
  InvokeModelCommand,
  type InvokeModelCommandInput,
} from '@aws-sdk/client-bedrock-runtime';
import { buildPrompt, formatAsLlamaPrompt, formatForClaude } from '@/services/ai/prompt-builder';
import { logValidationWarnings, validateResponse } from '@/services/ai/response-validator';
import type { AIProvider, AdvisorResponse, BedrockConfig, WealthContext } from '@/services/ai/types';

// ─── Model family detection ──────────────────────────────────────

type ModelFamily = 'claude' | 'llama' | 'nova' | 'glm' | 'unknown';

function detectModelFamily(modelId: string): ModelFamily {
  const id = modelId.toLowerCase();
  if (id.includes('anthropic') || id.includes('claude')) return 'claude';
  if (id.includes('meta') || id.includes('llama')) return 'llama';
  if (id.includes('amazon') || id.includes('nova')) return 'nova';
  if (id.includes('z-ai') || id.includes('glm')) return 'glm';
  return 'unknown';
}

// ─── Request body builders per model family ──────────────────────

function buildClaudeBody(
  systemPrompt: string,
  messages: { role: 'user' | 'assistant'; content: string }[],
): Record<string, unknown> {
  return {
    anthropic_version: 'bedrock-2023-05-31',
    system: systemPrompt,
    messages,
    max_tokens: 1024,
    temperature: 0.6,
    top_p: 0.9,
  };
}

function buildLlamaBody(prompt: string): Record<string, unknown> {
  return {
    prompt,
    max_gen_len: 512,
    temperature: 0.6,
    top_p: 0.9,
  };
}

function buildNovaBody(
  systemPrompt: string,
  messages: { role: 'user' | 'assistant'; content: string }[],
): Record<string, unknown> {
  return {
    system: [{ text: systemPrompt }],
    messages: messages.map((m) => ({
      role: m.role,
      content: [{ text: m.content }],
    })),
    inferenceConfig: {
      max_new_tokens: 1024,
      temperature: 0.6,
      top_p: 0.9,
    },
  };
}

function buildGLMBody(
  systemPrompt: string,
  messages: { role: 'user' | 'assistant'; content: string }[],
): Record<string, unknown> {
  return {
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
    max_tokens: 1024,
    temperature: 0.6,
  };
}

function extractGLMText(body: Record<string, unknown>): string {
  const choices = body.choices as Array<{ message?: { content?: string } }> | undefined;
  if (!Array.isArray(choices) || choices.length === 0) return '';
  return String(choices[0]?.message?.content ?? '').trim();
}

// ─── Response extractors per model family ────────────────────────

function extractClaudeText(body: Record<string, unknown>): string {
  const content = body.content as Array<{ type: string; text?: string }> | undefined;
  if (!Array.isArray(content)) return '';
  return content
    .filter((block) => block.type === 'text')
    .map((block) => block.text ?? '')
    .join('')
    .trim();
}

function extractLlamaText(body: Record<string, unknown>): string {
  return String(body.generation ?? '').trim();
}

function extractNovaText(body: Record<string, unknown>): string {
  const output = body.output as { message?: { content?: Array<{ text?: string }> } } | undefined;
  return (
    output?.message?.content
      ?.map((c) => c.text ?? '')
      .join('')
      .trim() ?? ''
  );
}

// ─── Retry utility ───────────────────────────────────────────────

async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts: number,
  label: string,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const delay = Math.pow(2, attempt - 1) * 1000; // 1s, 2s, 4s
      console.warn(
        `[Bedrock] ${label} — attempt ${attempt}/${maxAttempts} failed. Retrying in ${delay}ms.`,
        (error as Error).message?.slice(0, 120),
      );
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
  throw lastError;
}

// ─── BedrockProvider ─────────────────────────────────────────────

export class BedrockProvider implements AIProvider {
  readonly name = 'bedrock';

  private readonly client: BedrockRuntimeClient;
  private readonly config: BedrockConfig;

  constructor(config: BedrockConfig) {
    this.config = config;
    this.client = new BedrockRuntimeClient({
      region: config.region,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
        ...(config.sessionToken ? { sessionToken: config.sessionToken } : {}),
      },
      requestHandler: {
        // requestTimeout supported on HTTP handler options
        requestTimeout: config.timeoutMs,
      },
    });
  }

  async generateResponse(context: WealthContext): Promise<AdvisorResponse> {
    const startMs = Date.now();
    const { systemPrompt, messages } = buildPrompt(context);
    const family = detectModelFamily(this.config.modelId);

    console.info(
      `[Bedrock] invoking model=${this.config.modelId} family=${family} customer=${context.customerId}`,
    );

    const rawText = await withRetry(
      () => this.invokeModel(family, systemPrompt, messages),
      this.config.maxRetries,
      this.config.modelId,
    );

    const latencyMs = Date.now() - startMs;
    const { valid, sanitized, warnings } = validateResponse(rawText);

    logValidationWarnings('bedrock', warnings, latencyMs);

    if (!valid || !sanitized) {
      throw new Error(`[Bedrock] Invalid response after ${latencyMs}ms`);
    }

    console.info(`[Bedrock] ✓ ${sanitized.split(' ').length} words in ${latencyMs}ms`);

    return {
      answer: sanitized,
      provider: 'bedrock',
      latencyMs,
      modelId: this.config.modelId,
    };
  }

  private async invokeModel(
    family: ModelFamily,
    systemPrompt: string,
    messages: { role: 'user' | 'assistant'; content: string }[],
  ): Promise<string> {
    let requestBody: Record<string, unknown>;

    if (family === 'claude') {
      requestBody = buildClaudeBody(systemPrompt, formatForClaude(messages));
    } else if (family === 'llama') {
      const prompt = formatAsLlamaPrompt(
        systemPrompt,
        messages.map((m) => ({ role: m.role, content: m.content })),
      );
      requestBody = buildLlamaBody(prompt);
    } else if (family === 'nova') {
      requestBody = buildNovaBody(systemPrompt, messages);
    } else if (family === 'glm') {
      requestBody = buildGLMBody(systemPrompt, messages);
    } else {
      // Unknown family — attempt Claude format (most permissive)
      console.warn(`[Bedrock] Unknown model family for ${this.config.modelId}; using Claude format`);
      requestBody = buildClaudeBody(systemPrompt, formatForClaude(messages));
    }

    const input: InvokeModelCommandInput = {
      modelId: this.config.modelId,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify(requestBody),
    };

    const command = new InvokeModelCommand(input);
    const response = await this.client.send(command);

    const responseBody = JSON.parse(
      Buffer.from(response.body).toString('utf-8'),
    ) as Record<string, unknown>;

    if (family === 'claude') return extractClaudeText(responseBody);
    if (family === 'llama') return extractLlamaText(responseBody);
    if (family === 'nova') return extractNovaText(responseBody);
    if (family === 'glm') return extractGLMText(responseBody);
    return extractClaudeText(responseBody);
  }
}

// ─── Factory ─────────────────────────────────────────────────────

/**
 * Creates a BedrockProvider from environment variables.
 * Returns null if required credentials are missing.
 */
export function createBedrockProvider(): BedrockProvider | null {
  const region = process.env.BEDROCK_REGION;
  const modelId = process.env.BEDROCK_MODEL_ID;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

  if (!region || !modelId || !accessKeyId || !secretAccessKey) {
    const missing = [
      !region && 'BEDROCK_REGION',
      !modelId && 'BEDROCK_MODEL_ID',
      !accessKeyId && 'AWS_ACCESS_KEY_ID',
      !secretAccessKey && 'AWS_SECRET_ACCESS_KEY',
    ]
      .filter(Boolean)
      .join(', ');
    console.info(`[Bedrock] Skipped — missing env vars: ${missing}`);
    return null;
  }

  return new BedrockProvider({
    region,
    modelId,
    accessKeyId,
    secretAccessKey,
    sessionToken: process.env.AWS_SESSION_TOKEN,
    maxRetries: 3,
    timeoutMs: 30_000,
  });
}
