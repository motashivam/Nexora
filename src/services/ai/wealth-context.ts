/**
 * AI Service — Wealth Context Adapter
 *
 * Converts raw request data + customer records into the WealthContext
 * consumed by the AI gateway. This is the single place where HTTP request
 * data is translated into domain objects.
 */

import { isVoiceLanguage } from '@/features/avatar/services/voice';
import { sanitizeHistory } from '@/features/avatar/services/wealth-context';
import { buildConversationMemory } from '@/services/ai/prompt-builder';
import type { WealthContext } from '@/services/ai/types';
import { getCustomerRecord, getPersona, resolveCustomerId } from '@/services/customer-data';
import { buildGoalPlan } from '@/services/goal-engine';
import { buildRecommendations } from '@/services/recommendation-engine';
import { assignRm } from '@/services/rm-escalation';
import { buildFinancialProfile } from '@/services/wealth-engine';

export interface BuildContextResult {
  context: WealthContext;
  error?: never;
}

export interface BuildContextError {
  context?: never;
  error: { message: string; status: number };
}

/**
 * Builds a WealthContext from a raw advisory POST request body.
 * Returns either a valid context or a typed error.
 */
export function buildWealthContext(
  body: Record<string, unknown>,
): BuildContextResult | BuildContextError {
  // ── Validate prompt ──────────────────────────────────────────
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt) {
    return { error: { message: 'Prompt is required.', status: 400 } };
  }

  // ── Language ─────────────────────────────────────────────────
  const language =
    typeof body.language === 'string' && isVoiceLanguage(body.language)
      ? body.language
      : 'en-IN';

  // ── Customer resolution ───────────────────────────────────────
  const customerId = resolveCustomerId(
    typeof body.customerId === 'string' ? body.customerId : undefined,
  );
  const record = getCustomerRecord(customerId);
  if (!record) {
    return { error: { message: `Customer not found: ${customerId}`, status: 404 } };
  }

  // ── Financial profile ─────────────────────────────────────────
  const profile = buildFinancialProfile(record, getPersona(customerId));
  const goalPlan = buildGoalPlan(profile);
  const recommendations = buildRecommendations(profile, goalPlan);
  const rm = assignRm(profile);

  // ── Conversation memory ───────────────────────────────────────
  const rawHistory = sanitizeHistory(body.history);
  const memory = buildConversationMemory(rawHistory);

  return {
    context: {
      customerId,
      language,
      prompt,
      profile,
      goalPlan,
      recommendations,
      rm,
      memory,
    },
  };
}
