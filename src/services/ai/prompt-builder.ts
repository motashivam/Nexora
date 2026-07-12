/**
 * AI Service — Prompt Builder
 *
 * Builds the full Nexora system prompt and message array from a WealthContext.
 * Handles conversation memory: last 20 turns verbatim + older turns summarized.
 */

import { NEXORA_PERSONALITY } from '@/features/avatar/personality';
import { buildSystemInstruction } from '@/features/avatar/services/wealth-context';
import type { ConversationMemory, ConversationTurn, WealthContext } from '@/services/ai/types';

// ─── Memory constants ────────────────────────────────────────────

const MAX_VERBATIM_TURNS = 20;
const MAX_TURN_CHARS = 1200;
const MAX_SUMMARY_CHARS = 500;

// ─── Memory management ───────────────────────────────────────────

/**
 * Partitions raw history into recent (verbatim) + older (to summarize).
 * Input history is oldest-first, role is 'user' | 'nexora'.
 */
export function buildConversationMemory(
  rawHistory: { role: 'user' | 'nexora'; text: string }[],
): ConversationMemory {
  // Normalize to ConversationTurn roles
  const normalized: ConversationTurn[] = rawHistory.map((turn) => ({
    role: turn.role === 'nexora' ? 'assistant' : 'user',
    content: turn.text.slice(0, MAX_TURN_CHARS),
  }));

  if (normalized.length <= MAX_VERBATIM_TURNS) {
    return { recentTurns: normalized, olderSummary: '' };
  }

  const olderTurns = normalized.slice(0, normalized.length - MAX_VERBATIM_TURNS);
  const recentTurns = normalized.slice(normalized.length - MAX_VERBATIM_TURNS);

  return {
    recentTurns,
    olderSummary: summarizeTurns(olderTurns),
  };
}

/**
 * Rule-based summarizer — avoids an extra API call.
 * Extracts key topics and figures from older conversation turns.
 */
function summarizeTurns(turns: ConversationTurn[]): string {
  if (turns.length === 0) return '';

  const userQuestions = turns
    .filter((t) => t.role === 'user')
    .map((t) => t.content.slice(0, 120))
    .slice(-5);

  const summary =
    `Earlier in this conversation, the customer asked about: ${userQuestions.join('; ')}. ` +
    `(${turns.length} prior exchanges summarized.)`;

  return summary.slice(0, MAX_SUMMARY_CHARS);
}

// ─── Message array builders per provider ────────────────────────

export interface BuiltPrompt {
  systemPrompt: string;
  messages: ConversationTurn[];
}

/**
 * Builds the full prompt package from a WealthContext.
 * Used by all providers — each provider formats messages in their own API shape.
 */
export function buildPrompt(context: WealthContext): BuiltPrompt {
  const systemPrompt = buildSystemInstruction({
    profile: context.profile,
    goalPlan: context.goalPlan,
    recommendations: context.recommendations,
    rm: context.rm,
    language: context.language,
  });

  const messages: ConversationTurn[] = [];

  // Inject summary of older turns as a system-level context note
  if (context.memory.olderSummary) {
    messages.push({
      role: 'assistant',
      content: `[Context from earlier in our conversation: ${context.memory.olderSummary}]`,
    });
  }

  // Add verbatim recent turns
  messages.push(...context.memory.recentTurns);

  // Ensure the last message is the current user question
  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    messages.push({ role: 'user', content: context.prompt });
  }

  // Ensure conversation starts with user (some models reject assistant-first threads)
  while (messages.length > 0 && messages[0].role === 'assistant') {
    messages.shift();
  }

  return { systemPrompt, messages };
}

/**
 * Formats messages for Claude (Anthropic) on Bedrock.
 * Claude uses { role: 'user'|'assistant', content: string }[]
 */
export function formatForClaude(
  messages: ConversationTurn[],
): { role: 'user' | 'assistant'; content: string }[] {
  return messages.map((m) => ({ role: m.role, content: m.content }));
}

/**
 * Formats messages for Llama / Amazon Nova on Bedrock.
 * Uses chat template: <|system|>, <|user|>, <|assistant|>
 */
export function formatAsLlamaPrompt(systemPrompt: string, messages: ConversationTurn[]): string {
  const parts: string[] = [`<|system|>\n${systemPrompt}\n<|end|>`];
  for (const m of messages) {
    const tag = m.role === 'user' ? 'user' : 'assistant';
    parts.push(`<|${tag}|>\n${m.content}\n<|end|>`);
  }
  parts.push('<|assistant|>');
  return parts.join('\n');
}

/**
 * Formats messages for OpenAI-compatible APIs (OpenAI, HuggingFace router).
 */
export function formatForOpenAI(
  systemPrompt: string,
  messages: ConversationTurn[],
): { role: 'system' | 'user' | 'assistant'; content: string }[] {
  return [
    { role: 'system' as const, content: systemPrompt },
    ...messages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  ];
}

/**
 * Formats messages for Gemini (Google) — role must be 'user' | 'model'.
 */
export function formatForGemini(
  messages: ConversationTurn[],
): { role: 'user' | 'model'; parts: { text: string }[] }[] {
  return messages.map((m) => ({
    role: m.role === 'assistant' ? ('model' as const) : ('user' as const),
    parts: [{ text: m.content }],
  }));
}
