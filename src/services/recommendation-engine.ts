import { formatINRCompact } from '@/lib/format';
import { futureValueOfSip, recomputePlan } from '@/services/goal-engine';
import { createRng, INVESTMENT_WEIGHTS } from '@/services/wealth-engine';
import type { GoalPlan } from '@/types/goals';
import type { NotificationItem, Recommendation } from '@/types/recommendations';
import type { FinancialProfile } from '@/types/wealth';

/**
 * Modules 4/5/8 — Recommendation + Notifications Engine.
 *
 * Deterministic rules over the wealth profile and goal plan. Every
 * recommendation is quantified (what it frees, saves, or adds) and ranked;
 * the top ones also feed Nexora's system prompt so the avatar and the UI
 * never disagree about what to do next.
 */

const PRIORITY_ORDER: Record<Recommendation['priority'], number> = { high: 0, medium: 1, low: 2 };

export function buildRecommendations(profile: FinancialProfile, plan: GoalPlan): Recommendation[] {
  const { metrics, customer } = profile;
  const recommendations: Recommendation[] = [];

  // 1 · Spending — the fastest-growing discretionary category, tied to the goal.
  const runaway = profile.spending
    .filter((category) => category.kind === 'discretionary' && category.deltaPct > 8)
    .sort((a, b) => b.deltaPct - a.deltaPct)[0];
  if (runaway) {
    const freed = Math.round(runaway.monthly * 0.15);
    const corpusEffect = Math.round(
      futureValueOfSip(freed, plan.expectedReturnPct, plan.horizonYears),
    );
    recommendations.push({
      id: 'trim-runaway-spend',
      domain: 'spending',
      priority: runaway.deltaPct > 15 ? 'high' : 'medium',
      title: `Cap ${runaway.label.toLowerCase()} — up ${runaway.deltaPct.toFixed(1)}% this quarter`,
      body: `A 15% trim keeps the lifestyle and redirects ${formatINRCompact(freed)}/month. Invested instead, that alone adds ${formatINRCompact(corpusEffect)} to your ${plan.title.toLowerCase()} corpus by ${plan.targetYear}.`,
      impact: `Frees ${formatINRCompact(freed)}/month`,
      actionLabel: 'Set a category cap',
    });
  }

  // 2 · Subscriptions — silent recurring drain.
  const subscriptions = profile.spending.find((category) => category.key === 'subscriptions');
  if (subscriptions && subscriptions.monthly > metrics.monthlyIncome * 0.015) {
    const freed = Math.round(subscriptions.monthly * 0.4);
    recommendations.push({
      id: 'audit-subscriptions',
      domain: 'spending',
      priority: 'low',
      title: 'Audit your subscriptions',
      body: `${formatINRCompact(subscriptions.monthly)}/month renews on autopilot. Households typically cut ~40% without missing anything — that is ${formatINRCompact(freed)}/month back.`,
      impact: `Recovers ~${formatINRCompact(freed)}/month`,
      actionLabel: 'Review renewals',
    });
  }

  // 3 · Liquidity — emergency runway before anything else.
  if (metrics.emergencyMonths < 6) {
    const gapMonths = Math.max(6 - metrics.emergencyMonths, 0);
    const sweep = Math.max(Math.round(metrics.monthlySurplus * 0.4), 1000);
    const essentialMonthly = Math.round(
      profile.spending
        .filter((category) => category.kind === 'essential')
        .reduce((sum, category) => sum + category.monthly, 0),
    );
    const monthsToClose = Math.max(Math.ceil((gapMonths * essentialMonthly) / Math.max(sweep, 1)), 1);
    recommendations.push({
      id: 'build-runway',
      domain: 'liquidity',
      priority: metrics.emergencyMonths < 3 ? 'high' : 'medium',
      title: `Extend your emergency runway (${metrics.emergencyMonths.toFixed(1)} of 6 months)`,
      body: `An auto-sweep of ${formatINRCompact(sweep)}/month into a liquid fund closes the gap in about ${monthsToClose} months — before that, new market risk can wait.`,
      impact: `6-month runway in ~${monthsToClose} months`,
      actionLabel: 'Start an auto-sweep',
    });
  }

  // 4 · Debt — credit card balances compound faster than any fund.
  const creditCard = profile.liabilities.find((liability) => liability.key === 'credit-card');
  if (creditCard && creditCard.outstanding > metrics.monthlyIncome * 0.4) {
    const interestSaved = Math.round(creditCard.outstanding * 0.42);
    recommendations.push({
      id: 'clear-card',
      domain: 'debt',
      priority: metrics.debtRatioPct > 35 ? 'high' : 'medium',
      title: 'Clear the credit card before it compounds',
      body: `${formatINRCompact(creditCard.outstanding)} revolving at card rates costs ~${formatINRCompact(interestSaved)} a year — no investment beats paying this off first.`,
      impact: `Saves ~${formatINRCompact(interestSaved)}/year`,
      actionLabel: 'Schedule full payment',
    });
  }

  // 5 · Investment — SIP step-up sized to the goal, effect quantified.
  if (metrics.monthlySurplus > 0 && metrics.investmentReadinessPct >= 45) {
    const shortfall = Math.max(plan.requiredMonthly - plan.monthlyCommitment, 0);
    const stepUp = Math.min(Math.round(metrics.monthlySurplus * 0.3), Math.max(shortfall, 2000));
    if (stepUp >= 500) {
      const upgraded = recomputePlan(plan, plan.monthlyCommitment + stepUp);
      recommendations.push({
        id: 'sip-step-up',
        domain: 'investment',
        priority: plan.status === 'off-track' ? 'high' : 'medium',
        title: `Step up your SIP by ${formatINRCompact(stepUp)}/month`,
        body: `Your surplus absorbs it comfortably, and your ${plan.title.toLowerCase()} probability moves from ${plan.probabilityPct}% to ${upgraded.probabilityPct}%${
          upgraded.completionYear && plan.completionYear && upgraded.completionYear < plan.completionYear
            ? `, landing in ${upgraded.completionYear} instead of ${plan.completionYear}`
            : ''
        }.`,
        impact: `Probability ${plan.probabilityPct}% → ${upgraded.probabilityPct}%`,
        actionLabel: 'Increase SIP',
      });
    }
  }

  // 6 · Allocation drift vs the risk-profile blueprint.
  const book = ['fd', 'mf', 'stocks', 'gold'].map(
    (key) => profile.assets.find((slice) => slice.key === key)?.value ?? 0,
  );
  const bookTotal = book.reduce((sum, value) => sum + value, 0);
  if (bookTotal > 0) {
    const targets = INVESTMENT_WEIGHTS[customer.riskProfile];
    const labels = ['fixed deposits', 'mutual funds', 'stocks', 'gold'];
    let worst = -1;
    let worstGap = 0;
    book.forEach((value, index) => {
      const gap = value / bookTotal - targets[index];
      if (Math.abs(gap) > Math.abs(worstGap)) {
        worstGap = gap;
        worst = index;
      }
    });
    if (worst >= 0 && Math.abs(worstGap) > 0.1) {
      const direction = worstGap > 0 ? 'overweight' : 'underweight';
      recommendations.push({
        id: 'rebalance',
        domain: 'investment',
        priority: 'low',
        title: `Rebalance: ${direction} in ${labels[worst]}`,
        body: `Your ${customer.riskProfile.toLowerCase()} blueprint targets ${(targets[worst] * 100).toFixed(0)}% in ${labels[worst]}; you hold ${((book[worst] / bookTotal) * 100).toFixed(0)}%. A one-time rebalance restores the risk you actually chose.`,
        impact: `${Math.abs(worstGap * 100).toFixed(0)}pp off blueprint`,
        actionLabel: 'Rebalance portfolio',
      });
    }
  }

  // 7 · Protection — cover gap vs income.
  const insurance = profile.assets.find((slice) => slice.key === 'insurance')?.value ?? 0;
  if (insurance < metrics.monthlyIncome * 12 * 0.03) {
    recommendations.push({
      id: 'protection-gap',
      domain: 'protection',
      priority: 'medium',
      title: 'Close the protection gap',
      body: 'Your term and health cover lag your income level. Protection is the floor under every goal — a lapse here can unwind years of compounding.',
      impact: 'Shields all goals',
      actionLabel: 'Review cover',
    });
  }

  // 8 · HNI — private desk topics belong with a human.
  if (profile.isHni) {
    recommendations.push({
      id: 'hni-desk',
      domain: 'advisory',
      priority: 'medium',
      title: 'Annual private-desk review',
      body: 'At your scale, tax structuring, estate planning, and PMS eligibility deserve a sit-down with your dedicated Relationship Manager — Nexora can brief them with full context.',
      impact: 'RM with full context',
      actionLabel: 'Book RM review',
    });
  }

  return recommendations
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
    .slice(0, 6);
}

/* ─── Notifications (Module 8) ─────────────────────────────── */

const NOTIFICATION_KIND: Record<Recommendation['priority'], NotificationItem['kind']> = {
  high: 'alert',
  medium: 'insight',
  low: 'insight',
};

/** Proactive feed derived from recommendations + wins, with deterministic ages. */
export function buildNotifications(
  profile: FinancialProfile,
  plan: GoalPlan,
  recommendations: Recommendation[],
): NotificationItem[] {
  const rng = createRng(`${profile.customer.id}::notifications`);
  const ageFor = () => {
    const hours = Math.round(rng.range(1, 96));
    return hours < 24 ? `${hours}h ago` : `${Math.round(hours / 24)}d ago`;
  };

  const items: NotificationItem[] = recommendations.slice(0, 3).map((rec) => ({
    id: `notif-${rec.id}`,
    kind: NOTIFICATION_KIND[rec.priority],
    title: rec.title,
    body: rec.impact,
    ageLabel: ageFor(),
  }));

  if (plan.status === 'on-track') {
    items.push({
      id: 'notif-goal-on-track',
      kind: 'celebration',
      title: `${plan.title} is on track`,
      body: `${plan.probabilityPct}% achievement probability at the current pace.`,
      ageLabel: ageFor(),
    });
  }

  if (profile.metrics.netWorthDeltaPct > 0) {
    items.push({
      id: 'notif-networth',
      kind: 'celebration',
      title: `Net worth up ${profile.metrics.netWorthDeltaPct.toFixed(1)}% this quarter`,
      body: `Now at ${formatINRCompact(profile.metrics.netWorth)}.`,
      ageLabel: ageFor(),
    });
  }

  return items.slice(0, 4);
}
