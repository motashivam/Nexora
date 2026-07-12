import type { FinancialGoalKind } from './wealth';

/** Module 3 — Goal Planning Engine domain types. All amounts INR. */

export interface GoalPlan {
  kind: FinancialGoalKind;
  title: string;
  /** One-line framing of what the target buys. */
  description: string;
  /** Corpus needed at the horizon, inflation-adjusted. */
  targetCorpus: number;
  horizonYears: number;
  targetYear: number;
  /** Assets already earmarked toward this goal today. */
  currentCorpus: number;
  /** What flows toward the goal each month right now. */
  monthlyCommitment: number;
  /** SIP needed from today to land the target on time. */
  requiredMonthly: number;
  /** Nominal annual growth assumption from the risk profile. */
  expectedReturnPct: number;
  /** Corpus projected at the horizon at the current commitment. */
  projectedCorpus: number;
  /** projectedCorpus vs targetCorpus, clamped 0–100. */
  progressPct: number;
  probabilityPct: number;
  /** Year the corpus is reached at the current commitment; null if >40y out. */
  completionYear: number | null;
  status: 'on-track' | 'stretch' | 'off-track';
  /**
   * Customer-strength component of the probability model (readiness + health),
   * carried so what-if recomputation stays consistent client-side.
   */
  probabilityBasisPct: number;
}
