import { formatINRCompact, clamp } from '@/lib/format';
import type {
  AssetSlice,
  CashflowPoint,
  CustomerRecord,
  FinancialProfile,
  Insight,
  Liability,
  Persona,
  RiskProfile,
  SpendCategory,
  TrendPoint,
  WealthMetrics,
} from '@/types/wealth';

/**
 * NEXORA wealth engine.
 *
 * The dataset ships coarse per-customer aggregates in USD. This engine
 * (1) converts to INR with one documented constant, and (2) derives the
 * full 360° view — asset split, liabilities, category spending, trends —
 * DETERMINISTICALLY per customer: every random draw is seeded from the
 * customer ID, so a customer's profile is stable across requests,
 * sessions, and machines. No live data is fabricated at random.
 */

export const USD_TO_INR = 83;
export const HEALTH_MAX = 900;
/** Annual income (INR) at or above which a customer is treated as HNI. */
export const HNI_ANNUAL_INCOME = 15_000_000;

/* ─── Seeded randomness ────────────────────────────────────── */

function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Rng {
  next: () => number;
  range: (min: number, max: number) => number;
  chance: (probability: number) => boolean;
}

export function createRng(seedKey: string): Rng {
  const next = mulberry32(hashString(seedKey));
  return {
    next,
    range: (min, max) => min + next() * (max - min),
    chance: (probability) => next() < probability,
  };
}

/* ─── Helpers ──────────────────────────────────────────────── */

const inr = (usd: number) => Math.round(usd * USD_TO_INR);
const round1 = (value: number) => Math.round(value * 10) / 10;

/** Standard amortized EMI. Rate in % p.a., tenure in months. */
function emiFor(principal: number, annualRatePct: number, months: number): number {
  const r = annualRatePct / 1200;
  const factor = Math.pow(1 + r, months);
  return Math.round((principal * r * factor) / (factor - 1));
}

function lastMonthsLabels(count: number): string[] {
  const formatter = new Intl.DateTimeFormat('en', { month: 'short' });
  const labels: string[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i -= 1) {
    labels.push(formatter.format(new Date(now.getFullYear(), now.getMonth() - i, 1)));
  }
  return labels;
}

/* ─── Asset derivation ─────────────────────────────────────── */

/** Investment split weights per risk profile: [FD, Mutual Funds, Stocks, Gold]. */
export const INVESTMENT_WEIGHTS: Record<RiskProfile, [number, number, number, number]> = {
  Conservative: [0.48, 0.3, 0.06, 0.16],
  Moderate: [0.3, 0.4, 0.18, 0.12],
  Aggressive: [0.14, 0.42, 0.34, 0.1],
};

function deriveAssets(record: CustomerRecord, rng: Rng): AssetSlice[] {
  const investments = inr(record.investmentsUsd);
  const weights = INVESTMENT_WEIGHTS[record.riskProfile].map((w) => w * rng.range(0.88, 1.12));
  const weightSum = weights.reduce((sum, w) => sum + w, 0);
  const [fd, mf, stocks, gold] = weights.map((w) => Math.round((investments * w) / weightSum));
  const insurance = Math.round(inr(record.annualIncomeUsd) * rng.range(0.015, 0.04));

  return [
    { key: 'savings', label: 'Savings', value: inr(record.savingsUsd) },
    { key: 'fd', label: 'Fixed Deposits', value: fd },
    { key: 'mf', label: 'Mutual Funds', value: mf },
    { key: 'stocks', label: 'Stocks', value: stocks },
    { key: 'gold', label: 'Gold', value: gold },
    { key: 'insurance', label: 'Insurance Value', value: insurance },
  ];
}

/* ─── Liability derivation ─────────────────────────────────── */

function deriveLiabilities(record: CustomerRecord, monthlyIncome: number, rng: Rng): Liability[] {
  const annualIncome = inr(record.annualIncomeUsd);
  const discretionary = inr(record.discretionarySpendUsd);
  const liabilities: Liability[] = [];

  const eligibleForHomeLoan = record.age >= 30 && record.age <= 57 && annualIncome >= 3_000_000;
  if (eligibleForHomeLoan && rng.chance(0.55)) {
    const tenureMonths = Math.round(rng.range(8, 18)) * 12;
    let outstanding = Math.round(annualIncome * rng.range(1.5, 3.2));
    let emi = emiFor(outstanding, 8.5, tenureMonths);
    const emiCap = Math.round(monthlyIncome * 0.32);
    if (emi > emiCap) {
      outstanding = Math.round(outstanding * (emiCap / emi));
      emi = emiCap;
    }
    liabilities.push({
      key: 'home-loan',
      label: 'Home Loan',
      outstanding,
      emi,
      note: `EMI ${formatINRCompact(emi)} / month · ${Math.round(tenureMonths / 12)} yrs left`,
    });
  }

  if (rng.chance(0.8)) {
    const outstanding = Math.round(discretionary * rng.range(0.4, 1.3));
    const minDue = Math.round(outstanding * 0.05);
    const dueDays = Math.round(rng.range(3, 18));
    liabilities.push({
      key: 'credit-card',
      label: 'Credit Card',
      outstanding,
      emi: minDue,
      note: `Statement due in ${dueDays} days`,
    });
  }

  if (rng.chance(0.25)) {
    const monthsLeft = Math.round(rng.range(6, 30));
    const outstanding = Math.round(annualIncome * rng.range(0.08, 0.3));
    const emi = Math.round((outstanding / monthsLeft) * 1.07);
    liabilities.push({
      key: 'personal-loan',
      label: 'Personal Loan',
      outstanding,
      emi,
      note: `Closes in ${monthsLeft} months`,
    });
  }

  return liabilities;
}

/* ─── Spending derivation ──────────────────────────────────── */

interface CategorySeed {
  key: string;
  label: string;
  share: number;
  kind: 'essential' | 'discretionary';
}

const ESSENTIAL_SEEDS: CategorySeed[] = [
  { key: 'groceries', label: 'Food & Groceries', share: 0.4, kind: 'essential' },
  { key: 'utilities', label: 'Utilities & Bills', share: 0.26, kind: 'essential' },
  { key: 'transport', label: 'Transport', share: 0.2, kind: 'essential' },
  { key: 'health', label: 'Health & Insurance', share: 0.14, kind: 'essential' },
];

const DISCRETIONARY_SEEDS: CategorySeed[] = [
  { key: 'shopping', label: 'Shopping', share: 0.28, kind: 'discretionary' },
  { key: 'dining', label: 'Dining Out', share: 0.26, kind: 'discretionary' },
  { key: 'travel', label: 'Travel', share: 0.18, kind: 'discretionary' },
  { key: 'entertainment', label: 'Entertainment', share: 0.12, kind: 'discretionary' },
  { key: 'subscriptions', label: 'Subscriptions', share: 0.08, kind: 'discretionary' },
  { key: 'wellness', label: 'Fitness & Wellness', share: 0.08, kind: 'discretionary' },
];

/** Maps the dataset's Top_Spending_Category to a discretionary bucket key. */
const TOP_CATEGORY_MAP: Record<string, string> = {
  'Dining Out': 'dining',
  'Fitness & Wellness': 'wellness',
  'Gadgets & Tech': 'shopping',
  'Luxury Retail': 'shopping',
  'Subscription Services': 'subscriptions',
  Travel: 'travel',
};

function deriveSpending(record: CustomerRecord, rng: Rng): SpendCategory[] {
  const essential = inr(record.essentialSpendUsd);
  const discretionary = inr(record.discretionarySpendUsd);
  const boostedKey = TOP_CATEGORY_MAP[record.topSpendingCategory];

  const build = (seeds: CategorySeed[], bucketTotal: number): SpendCategory[] => {
    const jittered = seeds.map((seed) => ({
      ...seed,
      weight: seed.share * rng.range(0.85, 1.15) * (seed.key === boostedKey ? 1.4 : 1),
    }));
    const weightSum = jittered.reduce((sum, seed) => sum + seed.weight, 0);
    return jittered.map((seed) => ({
      key: seed.key,
      label: seed.label,
      kind: seed.kind,
      monthly: Math.round((bucketTotal * seed.weight) / weightSum),
      deltaPct: round1(seed.key === boostedKey ? rng.range(8, 24) : rng.range(-12, 18)),
    }));
  };

  return [...build(ESSENTIAL_SEEDS, essential), ...build(DISCRETIONARY_SEEDS, discretionary)].sort(
    (a, b) => b.monthly - a.monthly,
  );
}

/* ─── Trends ───────────────────────────────────────────────── */

function deriveNetWorthTrend(netWorth: number, totalAssets: number, surplus: number, rng: Rng): TrendPoint[] {
  const labels = lastMonthsLabels(8);
  const values: number[] = new Array(labels.length);
  let current = netWorth;
  for (let i = labels.length - 1; i >= 0; i -= 1) {
    values[i] = Math.round(current);
    const monthlyGain = surplus * rng.range(0.5, 0.9) + totalAssets * 0.006 * rng.range(0.4, 1.4);
    current -= monthlyGain;
  }
  return labels.map((month, index) => ({ month, value: values[index] }));
}

function deriveCashflow(monthlyIncome: number, essential: number, discretionary: number, rng: Rng): CashflowPoint[] {
  return lastMonthsLabels(6).map((month) => {
    const essentialMonth = Math.round(essential * rng.range(0.95, 1.05));
    const discretionaryMonth = Math.round(discretionary * rng.range(0.85, 1.15));
    const surplus = Math.max(monthlyIncome - essentialMonth - discretionaryMonth, 0);
    return {
      month,
      essential: essentialMonth,
      discretionary: discretionaryMonth,
      invested: Math.round(surplus * rng.range(0.55, 0.9)),
    };
  });
}

/* ─── Insights (rule-based; upgraded by the AI layer in Phase 7) ── */

function deriveInsights(
  record: CustomerRecord,
  metrics: WealthMetrics,
  spending: SpendCategory[],
): Insight[] {
  const insights: Insight[] = [];

  const boostedKey = TOP_CATEGORY_MAP[record.topSpendingCategory];
  const top = spending.find((category) => category.key === boostedKey);
  if (top) {
    insights.push({
      title: `${top.label} is up ${round1(top.deltaPct)}% this quarter`,
      body: `You spend about ${formatINRCompact(top.monthly)} a month here — trimming 10% frees ${formatINRCompact(
        top.monthly * 0.1,
      )} monthly for your ${record.primaryGoal.toLowerCase()} goal.`,
      tone: top.deltaPct > 12 ? 'watch' : 'positive',
    });
  }

  if (metrics.emergencyMonths < 3) {
    insights.push({
      title: 'Emergency runway needs attention',
      body: `Savings cover ${round1(metrics.emergencyMonths)} months of essentials. Building toward 6 months should come before new investments.`,
      tone: 'action',
    });
  } else if (metrics.emergencyMonths < 6) {
    insights.push({
      title: 'Emergency runway is close to target',
      body: `${round1(metrics.emergencyMonths)} months covered against a 6-month target — a small monthly top-up closes the gap.`,
      tone: 'watch',
    });
  } else {
    insights.push({
      title: 'Emergency reserves are healthy',
      body: `${round1(metrics.emergencyMonths)} months of essentials covered — above the 6-month benchmark private bankers recommend.`,
      tone: 'positive',
    });
  }

  if (metrics.debtRatioPct > 35) {
    insights.push({
      title: 'EMI load is heavy',
      body: `${round1(metrics.debtRatioPct)}% of income goes to obligations (${formatINRCompact(
        metrics.monthlyObligations,
      )}/month). Restructuring before new goals would help.`,
      tone: 'action',
    });
  } else if (metrics.investmentReadinessPct >= 60 && metrics.monthlySurplus > 0) {
    insights.push({
      title: 'Idle surplus can work harder',
      body: `Roughly ${formatINRCompact(metrics.monthlySurplus)} is left over monthly and readiness is ${Math.round(
        metrics.investmentReadinessPct,
      )}% — a systematic investment step-up looks comfortable.`,
      tone: 'action',
    });
  }

  return insights.slice(0, 3);
}

/* ─── Profile assembly ─────────────────────────────────────── */

export function buildFinancialProfile(record: CustomerRecord, persona: Persona | null): FinancialProfile {
  const rng = createRng(record.id);

  const monthlyIncome = Math.round(inr(record.annualIncomeUsd) / 12);
  const essential = inr(record.essentialSpendUsd);
  const discretionary = inr(record.discretionarySpendUsd);
  const monthlySpend = essential + discretionary;
  const monthlySurplus = monthlyIncome - monthlySpend;

  const assets = deriveAssets(record, rng);
  const liabilities = deriveLiabilities(record, monthlyIncome, rng);
  const spending = deriveSpending(record, rng);

  const totalAssets = assets.reduce((sum, slice) => sum + slice.value, 0);
  const totalLiabilities = liabilities.reduce((sum, liability) => sum + liability.outstanding, 0);
  const monthlyObligations = liabilities.reduce((sum, liability) => sum + liability.emi, 0);
  const netWorth = totalAssets - totalLiabilities;

  const savingsRatioPct = round1(clamp((monthlySurplus / monthlyIncome) * 100, 0, 95));
  const debtRatioPct = round1(clamp((monthlyObligations / monthlyIncome) * 100, 0, 95));
  const emergencyMonths = round1(inr(record.savingsUsd) / Math.max(essential, 1));

  const runwayPoints = (Math.min(emergencyMonths, 12) / 12) * 8;
  const debtPoints = debtRatioPct <= 20 ? 2 : debtRatioPct <= 35 ? 1 : 0;
  const liquidityScore10 = round1(clamp(runwayPoints + debtPoints, 0, 10));

  const investedInr = inr(record.investmentsUsd);
  const annualInr = inr(record.annualIncomeUsd);
  const investmentReadinessPct = Math.round(
    clamp(
      0.3 * (Math.min(savingsRatioPct, 40) / 40) * 100 +
        0.25 * (Math.min(emergencyMonths, 6) / 6) * 100 +
        0.2 * (100 - (Math.min(debtRatioPct, 50) / 50) * 100) +
        0.15 * Math.min(investedInr / (annualInr * 0.5), 1) * 100 +
        0.1 * ((clamp(record.healthScore, 400, HEALTH_MAX) - 400) / (HEALTH_MAX - 400)) * 100,
      0,
      100,
    ),
  );

  const netWorthTrend = deriveNetWorthTrend(netWorth, totalAssets, Math.max(monthlySurplus, 0), rng);
  const baseline = netWorthTrend[netWorthTrend.length - 4]?.value ?? netWorth;
  const netWorthDeltaPct = round1(((netWorth - baseline) / Math.max(Math.abs(baseline), 1)) * 100);

  const metrics: WealthMetrics = {
    totalAssets,
    totalLiabilities,
    netWorth,
    netWorthDeltaPct,
    monthlyIncome,
    monthlySpend,
    monthlySurplus,
    savingsRatioPct,
    debtRatioPct,
    monthlyObligations,
    emergencyMonths,
    liquidityScore10,
    healthScore: record.healthScore,
    healthMax: HEALTH_MAX,
    investmentReadinessPct,
  };

  return {
    customer: record,
    persona,
    displayName: persona?.name ?? `Customer ${record.id.replace('CUST_', '')}`,
    firstName: persona?.firstName ?? 'there',
    isHni: annualInr >= HNI_ANNUAL_INCOME,
    assets,
    liabilities,
    spending,
    netWorthTrend,
    cashflow: deriveCashflow(monthlyIncome, essential, discretionary, rng),
    metrics,
    insights: deriveInsights(record, metrics, spending),
  };
}
