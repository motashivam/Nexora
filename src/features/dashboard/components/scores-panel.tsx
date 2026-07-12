import { Card } from '@/components/ui/card';
import { ScoreRing } from '@/components/ui/score-ring';
import { SectionHeader } from '@/components/ui/section-header';
import { formatINRCompact } from '@/lib/format';
import type { WealthMetrics } from '@/types/wealth';

/** The Financial Health Engine read-out: three scores, one glance. */
export function ScoresPanel({ metrics }: { metrics: WealthMetrics }) {
  const liquidityTone =
    metrics.emergencyMonths >= 6 ? 'success' : metrics.emergencyMonths >= 3 ? 'warning' : 'danger';
  const readinessTone =
    metrics.investmentReadinessPct >= 70 ? 'success' : metrics.investmentReadinessPct >= 45 ? 'warning' : 'danger';

  return (
    <Card padding="lg" className="h-full">
      <SectionHeader
        as="h3"
        eyebrow="Module 9 · Financial Health Engine"
        title="Your scores, explained"
        description="Computed from income stability, liquidity, obligations, and how hard your money already works."
      />
      <div className="mt-8 flex flex-wrap items-start justify-around gap-8">
        <div className="flex flex-col items-center gap-3">
          <ScoreRing
            value={metrics.healthScore}
            max={metrics.healthMax}
            displayValue={String(metrics.healthScore)}
            label={`Health · ${metrics.healthMax}`}
          />
          <p className="text-xs text-faint">Bank-grade composite score</p>
        </div>
        <div className="flex flex-col items-center gap-3">
          <ScoreRing
            value={metrics.liquidityScore10}
            max={10}
            displayValue={metrics.liquidityScore10.toFixed(1)}
            label="Liquidity · 10"
            tone={liquidityTone}
            size={150}
          />
          <p className="text-xs text-faint">{metrics.emergencyMonths.toFixed(1)} months of essentials covered</p>
        </div>
        <div className="flex flex-col items-center gap-3">
          <ScoreRing
            value={metrics.investmentReadinessPct}
            max={100}
            displayValue={`${metrics.investmentReadinessPct}%`}
            label="Investment Readiness"
            tone={readinessTone}
            size={150}
          />
          <p className="text-xs text-faint">
            {metrics.monthlySurplus > 0
              ? `${formatINRCompact(metrics.monthlySurplus)}/month available to deploy`
              : 'Spending currently exceeds income'}
          </p>
        </div>
      </div>
    </Card>
  );
}
