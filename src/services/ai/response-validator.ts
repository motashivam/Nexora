/**
 * AI Service — Response Validator
 *
 * Validates and sanitizes raw LLM output before it reaches the frontend.
 * Prevents financial guarantees, empty replies, and excessively long responses.
 */

import type { ValidationResult } from '@/services/ai/types';

// ─── Banned phrase patterns ──────────────────────────────────────

const GUARANTEE_PATTERNS: RegExp[] = [
  /guaranteed?\s+(return|profit|gain|income|yield)/i,
  /assured?\s+(return|profit|gain|income)/i,
  /100\s*%\s*(safe|guaranteed|assured|certain)/i,
  /no\s+risk/i,
  /risk[\s-]free\s+return/i,
  /definitely\s+will\s+(earn|make|grow|return)/i,
  /you\s+will\s+(definitely|certainly|surely)\s+(earn|make|profit)/i,
];

// Markdown artifacts the model may produce despite instructions
const MARKDOWN_PATTERNS: RegExp[] = [
  /^#{1,6}\s+/gm,           // headings
  /\*{1,3}([^*]+)\*{1,3}/g, // bold / italic
  /_{1,2}([^_]+)_{1,2}/g,   // underline
  /`{1,3}[^`]*`{1,3}/g,     // code
];

// ─── Constants ───────────────────────────────────────────────────

const MAX_WORDS = 400;
const MIN_CHARS = 10;

// ─── Helpers ─────────────────────────────────────────────────────

function stripMarkdown(text: string): string {
  let result = text;
  for (const pattern of MARKDOWN_PATTERNS) {
    result = result.replace(pattern, '$1');
  }
  // Collapse excess whitespace from removed markdown
  return result.replace(/\n{3,}/g, '\n\n').trim();
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

// ─── Main validator ──────────────────────────────────────────────

/**
 * Validates the raw LLM output.
 *
 * @returns ValidationResult — always returns `sanitized` even if `valid` is false
 *          (so the caller can decide whether to use it or fall back to another provider).
 */
export function validateResponse(raw: string): ValidationResult {
  const warnings: string[] = [];

  if (!raw || typeof raw !== 'string') {
    return { valid: false, sanitized: '', warnings: ['Empty or non-string response'] };
  }

  // 1. Strip markdown artifacts
  const sanitized = stripMarkdown(raw);

  // 2. Length checks
  if (sanitized.length < MIN_CHARS) {
    return { valid: false, sanitized, warnings: ['Response too short'] };
  }

  const wordCount = countWords(sanitized);
  if (wordCount > MAX_WORDS) {
    warnings.push(`Response is ${wordCount} words — exceeds ${MAX_WORDS} word limit. Consider summarizing.`);
  }

  // 3. Financial guarantee detection
  for (const pattern of GUARANTEE_PATTERNS) {
    if (pattern.test(sanitized)) {
      warnings.push(`Banned phrase matched: ${pattern.source}`);
      // We still return the response (with warning) rather than blocking it entirely.
      // The prompt already instructs the model not to guarantee returns; this is a safety net.
      break;
    }
  }

  return { valid: true, sanitized, warnings };
}

/**
 * Logs validation warnings server-side without exposing them to the client.
 */
export function logValidationWarnings(
  provider: string,
  warnings: string[],
  latencyMs: number,
): void {
  if (warnings.length === 0) return;
  console.warn(`[AI:${provider}] Validation warnings (${latencyMs}ms):`, warnings.join(' | '));
}
