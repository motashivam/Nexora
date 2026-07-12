/**
 * AI Service — Shared Types
 *
 * Provider-agnostic interfaces for the Nexora AI gateway.
 * All concrete providers (Bedrock, Gemini, OpenAI, HF) implement AIProvider.
 * The route.ts never imports a provider directly — only the gateway.
 */

import type { VoiceLanguageCode } from '@/features/avatar/services/voice';
import type { GoalPlan } from '@/types/goals';
import type { Recommendation } from '@/types/recommendations';
import type { RmProfile } from '@/types/rm';
import type { FinancialProfile } from '@/types/wealth';

// ─── Conversation memory ────────────────────────────────────────

export interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface ConversationMemory {
  /** Last ≤20 verbatim turns (newest last). */
  recentTurns: ConversationTurn[];
  /** Compressed summary of older turns (empty when ≤20 total turns). */
  olderSummary: string;
}

// ─── Wealth context ─────────────────────────────────────────────

/**
 * The complete input for one advisory turn.
 * Built by wealth-context.ts from customer data + request.
 */
export interface WealthContext {
  customerId: string;
  language: VoiceLanguageCode;
  prompt: string;
  profile: FinancialProfile;
  goalPlan: GoalPlan;
  recommendations: Recommendation[];
  rm: RmProfile;
  memory: ConversationMemory;
}

// ─── Provider response ──────────────────────────────────────────

export interface AdvisorResponse {
  /** The validated text to display and speak. */
  answer: string;
  /** Which AI provider generated the answer. */
  provider: 'bedrock' | 'gemini' | 'openai' | 'huggingface' | 'fallback';
  /** Latency in milliseconds. */
  latencyMs: number;
  /** Bedrock model ID (only set for Bedrock provider). */
  modelId?: string;
}

// ─── Provider interface ─────────────────────────────────────────

/**
 * Every AI provider must implement this interface.
 * Dependency injection through the gateway — never instantiated in route.ts.
 */
export interface AIProvider {
  readonly name: string;
  generateResponse(context: WealthContext): Promise<AdvisorResponse>;
}

// ─── Provider config ────────────────────────────────────────────

export interface BedrockConfig {
  region: string;
  modelId: string;
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string;
  maxRetries: number;
  timeoutMs: number;
}

export interface FallbackProviderConfig {
  geminiApiKey?: string;
  openaiApiKey?: string;
  hfToken?: string;
}

// ─── Validation result ──────────────────────────────────────────

export interface ValidationResult {
  valid: boolean;
  sanitized: string;
  warnings: string[];
}
