import { clamp } from '@/lib/format';
import type { GoalPlan } from '@/types/goals';
import type { FinancialGoalKind, FinancialProfile, RiskProfile } from '@/types/wealth';

/**
 * Module 3 — Goal Planning Engine.
 *
 * Deterministic corpus math on top of the wealth engine's profile: target
 * corpus, required SIP, projected completion, and an achievement-probability
 * model. Pure functions only (no fs, no randomness) so the what-if lever can
 * recompute the same numbers client-side that the server rendered.
 */

const INFLATION_PCT = 5;
const MAX_PROJECTION_YEARS = 40;

/** Nominal annual growth assumption per risk profile (% p.a., blended portfolio). */
const EXPECTED_RETURN: Record<RiskProfile, number> = {
  Conservative: 8,
  Moderate: 10.5,
  Aggressive: 12.5,
};

export function expectedReturnFor(risk: RiskProfile): number {
  return EXPECTED_RETURN[risk];
}

/* ─── Time-value primitives ────────────────────────────────── */

export function futureValueLumpSum(present: number, annualRatePct: number, years: number): number {
  return present * Math.pow(1 + annualRatePct / 100, years);
}

/** FV of a monthly SIP invested at the start of each month. */
export function futureValueOfSip(monthly: number, annualRatePct: number, years: number): number {
  const r = annualRatePct / 1200;
  const n = Math.round(years * 12);
  if (n <= 0) return 0;
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

/** Monthly SIP needed so lump sum + SIP reach `target` in `years`. */
export function requiredMonthlySip(
  target: number,
  currentCorpus: number,
  annualRatePct: number,
  years: number,
): number {
  const gap = target - futureValueLumpSum(currentCorpus, annualRatePct, years);
  if (gap <= 0) return 0;
  const r = annualRatePct / 1200;
  const n = Math.round(years * 12);
  if (n <= 0) return gap;
  const factor = r === 0 ? n : ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
  return Math.ceil(gap / factor);
}

/** Years (1 decimal) until corpus + SIP reach `target`; null if beyond 40 years. */
export function yearsToTarget(
  target: number,
  currentCorpus: number,
  monthly: number,
  annualRatePct: number,
): number | null {
  if (currentCorpus >= target) return 0;
  const r = annualRatePct / 1200;
  let corpus = currentCorpus;
  const maxMonths = MAX_PROJECTION_YEARS * 12;
  for (let month = 1; month <= maxMonths; month += 1) {
    corpus = corpus * (1 + r) + monthly;
    if (corpus >= target) return Math.round((month / 12) * 10) / 10;
  }
  return null;
}

/* ─── Goal parameterization ────────────────────────────────── */

interface GoalSeed {
  title: string;
  description: string;
  horizonYears: (age: number) => number;
  /** Target in today's money. Emergency Fund is essentials-based and computed in buildGoalPlan. */
  todayTarget: (annualIncome: number, monthlySpend: number) => number;
  /** Share of the investment book already working toward this goal. */
  earmarkShare: number;
  /** Inflation applied to the target across the horizon. */
  inflate: boolean;
}

const GOAL_SEEDS: Record<FinancialGoalKind, GoalSeed> = {
  'Buy a Home': {
    title: 'Buy a Home',
    description: 'A home of your own — down payment to registration, fully funded.',
    horizonYears: (age) => clamp(Math.round((45 - age) / 2) + 5, 5, 10),
    todayTarget: (annualIncome) => annualIncome * 4,
    earmarkShare: 0.4,
    inflate: true,
  },
  Retirement: {
    title: 'Retirement',
    description: 'Financial independence — 20 years of today’s lifestyle, inflation-proofed.',
    horizonYears: (age) => Math.max(60 - age, 3),
    todayTarget: (_income, monthlySpend) => monthlySpend * 12 * 20,
    earmarkShare: 0.6,
    inflate: true,
  },
  "Children's Education": {
    title: "Children's Education",
    description: 'A world-class degree, funded before the first admission letter arrives.',
    horizonYears: () => 12,
    todayTarget: (annualIncome) => annualIncome * 1.8,
    earmarkShare: 0.35,
    inflate: true,
  },
  'Emergency Fund': {
    title: 'Emergency Fund',
    description: 'Six months of essentials, liquid and untouchable.',
    horizonYears: () => 2,
    todayTarget: (_income, monthlySpend) => monthlySpend * 4, // superseded by essentials-based target
    earmarkShare: 0,
    inflate: false,
  },
  'Wealth Growth': {
    title: 'Wealth Growth',
    description: 'Compounding as a habit — multiply the investment book itself.',
    horizonYears: () => 10,
    todayTarget: (annualIncome) => annualIncome * 2.5,
    earmarkShare: 0.7,
    inflate: true,
  },
};

/* ─── Probability model ────────────────────────────────────── */

/**
 * Achievement probability = commitment coverage (how much of the required
 * SIP is already flowing) + customer strength (readiness + health), capped
 * to an honest 2–98% band.
 */
function probabilityFor(requiredMonthly: number, monthlyCommitment: number, basisPct: number): number {
  if (requiredMonthly <= 0) return 98;
  const coverage = Math.min(monthlyCommitment / requiredMonthly, 1.25);
  return Math.round(clamp(60 * coverage + basisPct, 2, 98));
}

function statusFor(probabilityPct: number): GoalPlan['status'] {
  if (probabilityPct >= 70) return 'on-track';
  if (probabilityPct >= 45) return 'stretch';
  return 'off-track';
}

/* ─── Plan assembly ────────────────────────────────────────── */

export function buildGoalPlan(profile: FinancialProfile): GoalPlan {
  const { customer, metrics } = profile;
  const seed = GOAL_SEEDS[customer.primaryGoal];

  const annualIncome = metrics.monthlyIncome * 12;
  const horizonYears = seed.horizonYears(customer.age);
  // Emergency fund targets essentials, not total spend — computed from the category split.
  const essential = profile.spending
    .filter((category) => category.kind === 'essential')
    .reduce((sum, category) => sum + category.monthly, 0);
  const baseTarget =
    customer.primaryGoal === 'Emergency Fund'
      ? essential * 6
      : seed.todayTarget(annualIncome, metrics.monthlySpend);
  const targetCorpus = Math.round(
    seed.inflate ? futureValueLumpSum(baseTarget, INFLATION_PCT, horizonYears) : baseTarget,
  );

  const savings = profile.assets.find((slice) => slice.key === 'savings')?.value ?? 0;
  const investmentBook = profile.assets
    .filter((slice) => slice.key !== 'savings' && slice.key !== 'insurance')
    .reduce((sum, slice) => sum + slice.value, 0);
  const currentCorpus =
    customer.primaryGoal === 'Emergency Fund'
      ? savings
      : Math.round(investmentBook * seed.earmarkShare);

  // What already flows toward the goal: the earmark share of what this
  // customer actually invests each month (average of the cashflow series).
  const avgInvested =
    profile.cashflow.reduce((sum, point) => sum + point.invested, 0) /
    Math.max(profile.cashflow.length, 1);
  const commitmentShare = customer.primaryGoal === 'Emergency Fund' ? 0.35 : Math.max(seed.earmarkShare, 0.3);
  const monthlyCommitment = Math.round(avgInvested * commitmentShare);

  const expectedReturnPct =
    customer.primaryGoal === 'Emergency Fund' ? 6.5 : expectedReturnFor(customer.riskProfile);

  const healthNorm = clamp((customer.healthScore - 400) / 500, 0, 1);
  const probabilityBasisPct = Math.round(0.25 * metrics.investmentReadinessPct + 15 * healthNorm);

  const plan: GoalPlan = {
    kind: customer.primaryGoal,
    title: seed.title,
    description: seed.description,
    targetCorpus,
    horizonYears,
    targetYear: new Date().getFullYear() + horizonYears,
    currentCorpus,
    monthlyCommitment,
    requiredMonthly: requiredMonthlySip(targetCorpus, currentCorpus, expectedReturnPct, horizonYears),
    expectedReturnPct,
    projectedCorpus: 0,
    progressPct: 0,
    probabilityPct: 0,
    completionYear: null,
    status: 'off-track',
    probabilityBasisPct,
  };

  return recomputePlan(plan, monthlyCommitment);
}

/**
 * The what-if lever: same plan, different monthly commitment. Used by the
 * server for the baseline and by the client slider for live scenarios.
 */
export function recomputePlan(plan: GoalPlan, monthlyCommitment: number): GoalPlan {
  const projectedCorpus = Math.round(
    futureValueLumpSum(plan.currentCorpus, plan.expectedReturnPct, plan.horizonYears) +
      futureValueOfSip(monthlyCommitment, plan.expectedReturnPct, plan.horizonYears),
  );
  const probabilityPct = probabilityFor(plan.requiredMonthly, monthlyCommitment, plan.probabilityBasisPct);
  const years = yearsToTarget(plan.targetCorpus, plan.currentCorpus, monthlyCommitment, plan.expectedReturnPct);

  return {
    ...plan,
    monthlyCommitment,
    projectedCorpus,
    progressPct: Math.round(clamp((projectedCorpus / Math.max(plan.targetCorpus, 1)) * 100, 0, 100)),
    probabilityPct,
    completionYear: years === null ? null : Math.round(new Date().getFullYear() + years),
    status: statusFor(probabilityPct),
  };
}

/** Yearly corpus trajectory for charts — index 0 is today. */
export function projectTrajectory(plan: GoalPlan, monthlyCommitment: number): { year: number; value: number }[] {
  const startYear = new Date().getFullYear();
  const points: { year: number; value: number }[] = [];
  for (let year = 0; year <= plan.horizonYears; year += 1) {
    points.push({
      year: startYear + year,
      value: Math.round(
        futureValueLumpSum(plan.currentCorpus, plan.expectedReturnPct, year) +
          futureValueOfSip(monthlyCommitment, plan.expectedReturnPct, year),
      ),
    });
  }
  return points;
}
