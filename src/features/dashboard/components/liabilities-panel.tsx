import { CheckCircle2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { SectionHeader } from '@/components/ui/section-header';
import { formatINRCompact, formatPercent } from '@/lib/format';
import type { Liability, WealthMetrics } from '@/types/wealth';

/** Liabilities and debt load — severity carried by the meter tone. */
export function LiabilitiesPanel({
  liabilities,
  metrics,
}: {
  liabilities: Liability[];
  metrics: WealthMetrics;
}) {
  const debtTone = metrics.debtRatioPct <= 20 ? 'success' : metrics.debtRatioPct <= 35 ? 'warning' : 'danger';

  return (
    <Card padding="lg" className="h-full">
      <SectionHeader
        as="h3"
        eyebrow="Module 1 · Liabilities"
        title="Obligations, under control"
        description="Loans and dues, with your debt-to-income headroom."
      />

      <div className="mt-6">
        <Progress
          label="Debt-to-income"
          valueText={`${formatPercent(metrics.debtRatioPct, 1)} · ${formatINRCompact(metrics.monthlyObligations)}/mo`}
          value={metrics.debtRatioPct}
          max={60}
          tone={debtTone}
        />
        <p className="mt-2 text-xs leading-5 text-faint">
          Bankers treat up to 35% of income in EMIs as sustainable; below 20% is comfortable.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {liabilities.length === 0 ? (
          <div className="rounded-tile border border-success/20 bg-success/5 p-5">
            <Badge tone="success">
              <CheckCircle2 />
              Debt-free
            </Badge>
            <p className="mt-3 text-sm leading-6 text-muted">
              No active loans or card dues on record — your entire surplus can serve your goals.
            </p>
          </div>
        ) : (
          liabilities.map((liability) => (
            <div key={liability.key} className="flex items-start justify-between gap-4 rounded-tile border border-white/8 bg-black/25 p-4">
              <div>
                <p className="text-sm font-medium text-foreground">{liability.label}</p>
                <p className="mt-1 text-xs leading-5 text-faint">{liability.note}</p>
              </div>
              <p className="font-mono text-sm text-foreground">{formatINRCompact(liability.outstanding)}</p>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
