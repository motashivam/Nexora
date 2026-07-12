import { formatINRCompact } from '@/lib/format';
import { createRng } from '@/services/wealth-engine';
import type { GoalPlan } from '@/types/goals';
import type { EscalationTrigger, RmProfile } from '@/types/rm';
import type { FinancialProfile } from '@/types/wealth';

/**
 * Module 6 — Relationship Manager escalation.
 *
 * Deterministic RM assignment (same customer always meets the same RM) and
 * rule-based escalation triggers. The Gemini handoff briefing is generated
 * in /api/escalation using the conversation context.
 */

const RM_ROSTER: RmProfile[] = [
  {
    id: 'rm-arjun-desai',
    name: 'Arjun Desai',
    initials: 'AD',
    title: 'Senior Relationship Manager',
    specialties: ['Goal-based planning', 'Mutual funds', 'Retirement'],
    languages: ['English', 'Hindi', 'Gujarati'],
    sla: 'Responds within 4 business hours',
  },
  {
    id: 'rm-priya-nair',
    name: 'Priya Nair',
    initials: 'PN',
    title: 'Relationship Manager, Retail Wealth',
    specialties: ['First-time investors', 'SIP planning', 'Insurance'],
    languages: ['English', 'Hindi', 'Malayalam'],
    sla: 'Responds within 4 business hours',
  },
  {
    id: 'rm-sameer-kulkarni',
    name: 'Sameer Kulkarni',
    initials: 'SK',
    title: 'Relationship Manager, Loans & Credit',
    specialties: ['Debt restructuring', 'Home loans', 'Credit health'],
    languages: ['English', 'Hindi', 'Marathi'],
    sla: 'Responds within 4 business hours',
  },
];

const HNI_RM: RmProfile = {
  id: 'rm-devika-raghavan',
  name: 'Devika Raghavan',
  initials: 'DR',
  title: 'Private Banker, IDBI Private Clients',
  specialties: ['Estate planning', 'Tax structuring', 'PMS & AIF'],
  languages: ['English', 'Hindi', 'Tamil'],
  sla: 'Responds within 2 business hours',
};

/** HNIs get the private banker; everyone else is stably matched to the roster. */
export function assignRm(profile: FinancialProfile): RmProfile {
  if (profile.isHni) return HNI_RM;
  const rng = createRng(`${profile.customer.id}::rm`);
  return RM_ROSTER[Math.floor(rng.next() * RM_ROSTER.length) % RM_ROSTER.length];
}

/** Why a human should (or shouldn't) step in — shown as a checklist and fed to the briefing. */
export function escalationTriggersFor(profile: FinancialProfile, plan: GoalPlan): EscalationTrigger[] {
  const { metrics } = profile;
  return [
    {
      key: 'hni',
      label: 'Private Client (HNI)',
      detail: 'Dedicated private banker with proactive reviews.',
      active: profile.isHni,
    },
    {
      key: 'complex-topics',
      label: 'Complex advisory scope',
      detail: 'Tax, estate, PMS, or restructuring needs human sign-off.',
      active: profile.isHni || metrics.netWorth >= 20_000_000,
    },
    {
      key: 'goal-risk',
      label: `${plan.title} needs intervention`,
      detail: `Achievement probability is ${plan.probabilityPct}% — a human review can restructure the path.`,
      active: plan.status === 'off-track',
    },
    {
      key: 'debt-load',
      label: 'Heavy EMI load',
      detail: `${metrics.debtRatioPct.toFixed(1)}% of income goes to obligations (${formatINRCompact(metrics.monthlyObligations)}/month).`,
      active: metrics.debtRatioPct > 35,
    },
    {
      key: 'liquidity',
      label: 'Thin emergency runway',
      detail: `${metrics.emergencyMonths.toFixed(1)} months of essentials covered against a 6-month bar.`,
      active: metrics.emergencyMonths < 3,
    },
  ];
}

export function shouldAutoEscalate(triggers: EscalationTrigger[]): boolean {
  return triggers.some((trigger) => trigger.active);
}
