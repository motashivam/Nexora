import { notFound } from 'next/navigation';

import { ModuleNav } from '@/components/layout/module-nav';
import { TopNav } from '@/components/layout/top-nav';
import { BottomNav } from '@/components/layout/bottom-nav';
import { Reveal } from '@/components/motion/reveal';
import { AdvisoryStudio } from '@/features/avatar/components/advisory-studio';
import { AllocationDonut } from '@/features/dashboard/components/allocation-donut';
import { CashflowChart } from '@/features/dashboard/components/cashflow-chart';
import { DashboardHero } from '@/features/dashboard/components/dashboard-hero';
import { LiabilitiesPanel } from '@/features/dashboard/components/liabilities-panel';
import { MetricStrip } from '@/features/dashboard/components/metric-strip';
import { NetWorthTrend } from '@/features/dashboard/components/net-worth-trend';
import { ScoresPanel } from '@/features/dashboard/components/scores-panel';
import { SpendingPanel } from '@/features/dashboard/components/spending-panel';
import { GoalPlanner } from '@/features/goals/components/goal-planner';
import { RecommendationCenter } from '@/features/recommendations/components/recommendation-center';
import { RmEscalationPanel } from '@/features/rm/components/rm-escalation-panel';
import { getCustomerRecord, getPersona, personas, resolveCustomerId } from '@/services/customer-data';
import { buildGoalPlan } from '@/services/goal-engine';
import { buildNotifications, buildRecommendations } from '@/services/recommendation-engine';
import { assignRm, escalationTriggersFor } from '@/services/rm-escalation';
import { buildFinancialProfile } from '@/services/wealth-engine';

interface HomeProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const requested = typeof params.customer === 'string' ? params.customer : undefined;
  const tab = typeof params.tab === 'string' ? params.tab : 'overview';
  const customerId = resolveCustomerId(requested);
  const record = getCustomerRecord(customerId);
  if (!record) notFound();

  const profile = buildFinancialProfile(record, getPersona(customerId));
  const goalPlan = buildGoalPlan(profile);
  const recommendations = buildRecommendations(profile, goalPlan);
  const notifications = buildNotifications(profile, goalPlan, recommendations);
  const rm = assignRm(profile);
  const triggers = escalationTriggersFor(profile, goalPlan);

  return (
    <main className="min-h-screen bg-background text-foreground pb-20 md:pb-0">
      <TopNav />
      <ModuleNav activeTab={tab} customerId={customerId} />
      <BottomNav activeTab={tab} customerId={customerId} />

      {tab === 'overview' && (
        <>
          <DashboardHero profile={profile} personas={personas} />

          <section className="mx-auto max-w-7xl px-6 pt-10 pb-4 lg:px-10">
            <Reveal>
              <MetricStrip metrics={profile.metrics} />
            </Reveal>
          </section>

          <section className="mx-auto max-w-7xl px-6 py-4 lg:px-10 lg:py-6">
            <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
              <Reveal className="h-full">
                <NetWorthTrend data={profile.netWorthTrend} deltaPct={profile.metrics.netWorthDeltaPct} />
              </Reveal>
              <Reveal className="h-full" delay={0.08}>
                <AllocationDonut assets={profile.assets} />
              </Reveal>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-6 py-4 lg:px-10 lg:py-6">
            <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
              <Reveal className="h-full">
                <CashflowChart data={profile.cashflow} />
              </Reveal>
              <Reveal className="h-full" delay={0.08}>
                <LiabilitiesPanel liabilities={profile.liabilities} metrics={profile.metrics} />
              </Reveal>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-6 py-4 lg:px-10 lg:py-6">
            <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
              <Reveal className="h-full">
                <SpendingPanel spending={profile.spending} insights={profile.insights} />
              </Reveal>
              <Reveal className="h-full" delay={0.08}>
                <ScoresPanel metrics={profile.metrics} />
              </Reveal>
            </div>
          </section>
        </>
      )}

      {tab === 'goals' && (
        <section id="goals" className="mx-auto max-w-7xl scroll-mt-6 px-6 py-4 lg:px-10 lg:py-6">
          <Reveal>
            <GoalPlanner plan={goalPlan} monthlySurplus={profile.metrics.monthlySurplus} />
          </Reveal>
        </section>
      )}

      {tab === 'intelligence' && (
        <section id="intelligence" className="mx-auto max-w-7xl scroll-mt-6 px-6 py-4 lg:px-10 lg:py-6">
          <Reveal>
            <RecommendationCenter recommendations={recommendations} notifications={notifications} />
          </Reveal>
        </section>
      )}

      {tab === 'avatar' && (
        <section id="avatar" className="mx-auto max-w-7xl scroll-mt-6 px-6 py-4 lg:px-10 lg:py-6">
          <Reveal>
            <AdvisoryStudio customerId={customerId} customerFirstName={profile.firstName} />
          </Reveal>
        </section>
      )}

      {tab === 'rm' && (
        <section id="rm" className="mx-auto max-w-7xl scroll-mt-6 px-6 py-4 pb-10 lg:px-10 lg:py-6">
          <Reveal>
            <RmEscalationPanel customerId={customerId} rm={rm} triggers={triggers} />
          </Reveal>
        </section>
      )}

      <footer className="border-t border-divider">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-6 lg:px-10">
          <p className="text-xs text-faint">
            NEXORA WealthOS · IDBI Innovate 2026 · Illustrative guidance, not investment advice.
          </p>
          <p className="font-mono text-xs text-faint">{customerId}</p>
        </div>
      </footer>
    </main>
  );
}

