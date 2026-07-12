import { Card } from '@/components/ui/card';
import { Stat } from '@/components/ui/stat';
import { formatINRCompact, formatPercent, formatScore, formatSignedPercent } from '@/lib/format';
import type { WealthMetrics } from '@/types/wealth';

/** Headline metric row — the four numbers a private banker leads with. */
export function MetricStrip({ metrics }: { metrics: WealthMetrics }) {
  const debtSentiment =
    metrics.debtRatioPct <= 20 ? 'positive' : metrics.debtRatioPct <= 35 ? 'neutral' : 'negative';
  const debtLabel =
    metrics.debtRatioPct <= 20
      ? 'Comfortably low'
      : metrics.debtRatioPct <= 35
        ? 'Within healthy range'
        : 'Above safe threshold';

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card variant="luxury" className="hover-lift">
        <Stat
          label="Net Worth"
          value={formatINRCompact(metrics.netWorth)}
          delta={{
            label: `${formatSignedPercent(metrics.netWorthDeltaPct)} vs last quarter`,
            direction: metrics.netWorthDeltaPct >= 0 ? 'up' : 'down',
            sentiment: metrics.netWorthDeltaPct >= 0 ? 'positive' : 'negative',
          }}
          hint={`Assets ${formatINRCompact(metrics.totalAssets)} · Liabilities ${formatINRCompact(metrics.totalLiabilities)}`}
        />
      </Card>
      <Card className="hover-lift">
        <Stat
          label="Savings Ratio"
          value={formatPercent(metrics.savingsRatioPct, 1)}
          delta={{
            label: `${formatINRCompact(metrics.monthlySurplus)} surplus / month`,
            direction: metrics.monthlySurplus > 0 ? 'up' : 'down',
            sentiment: metrics.monthlySurplus > 0 ? 'positive' : 'negative',
          }}
          hint="Share of income left after all spending"
        />
      </Card>
      <Card className="hover-lift">
        <Stat
          label="Debt Ratio"
          value={formatPercent(metrics.debtRatioPct, 1)}
          delta={{ label: debtLabel, direction: 'flat', sentiment: debtSentiment }}
          hint={`Obligations ${formatINRCompact(metrics.monthlyObligations)} / month`}
        />
      </Card>
      <Card className="hover-lift">
        <Stat
          label="Liquidity Score"
          value={formatScore(metrics.liquidityScore10)}
          delta={{
            label: `${metrics.emergencyMonths.toFixed(1)} months emergency runway`,
            direction: 'flat',
            sentiment: metrics.emergencyMonths >= 6 ? 'positive' : 'neutral',
          }}
          hint="Cash cover for essential spending"
        />
      </Card>
    </div>
  );
}
