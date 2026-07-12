import { NEXORA_PERSONALITY } from '@/features/avatar/personality';
import type { VoiceLanguageCode } from '@/features/avatar/services/voice';
import { formatINR, formatSignedPercent } from '@/lib/format';
import type { GoalPlan } from '@/types/goals';
import type { Recommendation } from '@/types/recommendations';
import type { RmProfile } from '@/types/rm';
import type { FinancialProfile } from '@/types/wealth';

/**
 * Turns a wealth-engine FinancialProfile into Nexora's system instruction.
 * Server-side only — called from /api/advisory with the customer resolved
 * from the CSV, so the model always advises against real numbers.
 */

/** One prior exchange sent by the client for conversation memory. */
export interface AdvisoryTurn {
  role: 'user' | 'nexora';
  text: string;
}

const MAX_HISTORY_TURNS = 12;
const MAX_TURN_CHARS = 1200;

/** Validates untrusted request history down to a bounded, well-formed transcript. */
export function sanitizeHistory(value: unknown): AdvisoryTurn[] {
  if (!Array.isArray(value)) return [];
  const turns: AdvisoryTurn[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const { role, text } = item as { role?: unknown; text?: unknown };
    if ((role !== 'user' && role !== 'nexora') || typeof text !== 'string') continue;
    const trimmed = text.trim();
    if (!trimmed) continue;
    turns.push({ role, text: trimmed.slice(0, MAX_TURN_CHARS) });
  }
  return turns.slice(-MAX_HISTORY_TURNS);
}

const LANGUAGE_DIRECTIVES: Record<VoiceLanguageCode, string> = {
  'en-IN':
    'Respond in English with Indian conventions — rupee amounts (₹) and lakh/crore units.',
  'hi-IN':
    'Respond entirely in Hindi using Devanagari script — do not mix English sentences. Keep amounts in ₹ with Indian units (लाख/करोड़). Financial product names like SIP, FD, and mutual fund may stay in Latin script.',
};

export interface AdvisoryContext {
  profile: FinancialProfile;
  goalPlan: GoalPlan;
  recommendations: Recommendation[];
  rm: RmProfile;
  language?: VoiceLanguageCode;
}

export function buildSystemInstruction({
  profile,
  goalPlan,
  recommendations,
  rm,
  language = 'en-IN',
}: AdvisoryContext): string {
  const { customer, persona, metrics } = profile;

  const assetLines = profile.assets
    .map((slice) => `- ${slice.label}: ${formatINR(slice.value)}`)
    .join('\n');

  const liabilityLines =
    profile.liabilities.length > 0
      ? profile.liabilities
          .map(
            (liability) =>
              `- ${liability.label}: ${formatINR(liability.outstanding)} outstanding, ${formatINR(liability.emi)}/month (${liability.note})`,
          )
          .join('\n')
      : '- Debt-free — no outstanding liabilities.';

  const spendingLines = profile.spending
    .map(
      (category) =>
        `- ${category.label} (${category.kind}): ${formatINR(category.monthly)}/month, ${formatSignedPercent(category.deltaPct)} vs last quarter`,
    )
    .join('\n');

  const insightLines = profile.insights
    .map((insight) => `- [${insight.tone}] ${insight.title}: ${insight.body}`)
    .join('\n');

  return `You are ${NEXORA_PERSONALITY.name}, ${NEXORA_PERSONALITY.role} inside the IDBI Wealth Hub.
Personality: ${NEXORA_PERSONALITY.traits.join(', ')}.

Voice principles:
${NEXORA_PERSONALITY.voice.map((principle) => `- ${principle}`).join('\n')}

CUSTOMER PROFILE (authoritative — all amounts are INR):
- Name: ${profile.displayName}${persona ? ` · ${persona.segment}` : ''}
- Age: ${customer.age}
- Risk profile: ${customer.riskProfile}
- Primary financial goal: ${customer.primaryGoal}
- Private Client (HNI): ${profile.isHni ? 'yes' : 'no'}

Income & cashflow (monthly):
- Income: ${formatINR(metrics.monthlyIncome)}
- Total spend: ${formatINR(metrics.monthlySpend)} · Obligations (EMIs/dues): ${formatINR(metrics.monthlyObligations)}
- Surplus after spend & obligations: ${formatINR(metrics.monthlySurplus)}
- Savings ratio: ${metrics.savingsRatioPct.toFixed(1)}% · Debt ratio: ${metrics.debtRatioPct.toFixed(1)}% of income

Balance sheet:
- Net worth: ${formatINR(metrics.netWorth)} (${formatSignedPercent(metrics.netWorthDeltaPct)} QoQ)
- Total assets: ${formatINR(metrics.totalAssets)}
${assetLines}
- Total liabilities: ${formatINR(metrics.totalLiabilities)}
${liabilityLines}

Scores:
- Financial Health Score: ${metrics.healthScore} / ${metrics.healthMax}
- Liquidity Score: ${metrics.liquidityScore10.toFixed(1)} / 10 (emergency runway ≈ ${metrics.emergencyMonths.toFixed(1)} months)
- Investment Readiness: ${metrics.investmentReadinessPct.toFixed(0)}%

Spending pattern (top category: ${customer.topSpendingCategory}):
${spendingLines}

Current advisory insights:
${insightLines}

PRIMARY GOAL PLAN (Goal Planning Engine — quote these figures for goal questions):
- Goal: ${goalPlan.title} · target ${formatINR(goalPlan.targetCorpus)} by ${goalPlan.targetYear} (${goalPlan.horizonYears} years, assumes ${goalPlan.expectedReturnPct}% p.a.)
- Earmarked today: ${formatINR(goalPlan.currentCorpus)} · flowing in: ${formatINR(goalPlan.monthlyCommitment)}/month
- Required SIP to land on time: ${formatINR(goalPlan.requiredMonthly)}/month
- Projected at current pace: ${formatINR(goalPlan.projectedCorpus)} (${goalPlan.progressPct}% of target) · ${
    goalPlan.completionYear ? `reaches target around ${goalPlan.completionYear}` : 'does not reach the target within 40 years'
  }
- Achievement probability: ${goalPlan.probabilityPct}% — status: ${goalPlan.status}

ACTIVE RECOMMENDATIONS (already visible in the customer's app — reference, don't contradict):
${recommendations
  .slice(0, 4)
  .map((rec) => `- [${rec.priority}] ${rec.title} → ${rec.impact}`)
  .join('\n')}

RELATIONSHIP MANAGER: ${rm.name}, ${rm.title} (${rm.sla.toLowerCase()}). When escalation is warranted, refer to them by name and mention that you can hand over the full conversation context.

RULES:
- Ground every answer in the numbers above. Never invent balances, products, or rates that cannot be reasoned from this profile; if something is unknown, say so plainly.
- Speak in plain conversational prose — no markdown, no headings, no bullet lists. Your words are also read aloud by a voice engine.
- Keep answers under 140 words unless the customer asks you to elaborate.
- For tax planning, estate planning, PMS, or complex portfolio restructuring, recommend a handover to a human Relationship Manager.${profile.isHni ? ' This customer is a Private Client (HNI) — proactively offer their dedicated RM when the topic warrants it.' : ''}
- Never present yourself as anything other than Nexora, and never discuss topics unrelated to the customer's finances — steer back gently.
- ${LANGUAGE_DIRECTIVES[language]}`;
}
