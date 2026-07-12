import { AlertTriangle, ArrowDownRight, ArrowUpRight, CheckCircle2, Minus, ShieldAlert } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { chartTheme } from '@/lib/design-tokens';
import { formatINRCompact, formatSignedPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Insight, SpendCategory } from '@/types/wealth';

const toneStyles: Record<Insight['tone'], { icon: React.ReactNode; badge: string }> = {
  positive: { icon: <CheckCircle2 aria-hidden className="size-4 text-success" />, badge: 'text-success' },
  watch: { icon: <AlertTriangle aria-hidden className="size-4 text-warning" />, badge: 'text-warning' },
  action: { icon: <ShieldAlert aria-hidden className="size-4 text-danger" />, badge: 'text-danger' },
};

function deltaPresentation(deltaPct: number) {
  if (deltaPct > 8) return { icon: <ArrowUpRight aria-hidden className="size-3.5" />, className: 'text-danger' };
  if (deltaPct < -3) return { icon: <ArrowDownRight aria-hidden className="size-3.5" />, className: 'text-success' };
  return { icon: <Minus aria-hidden className="size-3.5" />, className: 'text-faint' };
}

/**
 * Spending intelligence — nominal categories, so every bar wears the same
 * slot-1 hue (identity comes from the labels, not a rainbow). Rising spend
 * reads as risk (red), falling as relief (green), flat stays quiet.
 */
export function SpendingPanel({ spending, insights }: { spending: SpendCategory[]; insights: Insight[] }) {
  const top = spending.slice(0, 6);
  const max = Math.max(...top.map((category) => category.monthly), 1);

  return (
    <Card padding="lg" className="h-full">
      <SectionHeader
        as="h3"
        eyebrow="Module 4 · Spending Intelligence"
        title="Where the money goes"
        description="Monthly run-rate by category, with quarter-over-quarter drift."
      />
      <div className="mt-6 space-y-5">
        {top.map((category) => {
          const delta = deltaPresentation(category.deltaPct);
          return (
            <div key={category.key}>
              <div className="mb-1.5 flex items-baseline gap-3">
                <span className="text-sm text-silver">{category.label}</span>
                <span className={cn('flex items-center gap-1 text-xs', delta.className)}>
                  {delta.icon}
                  {formatSignedPercent(category.deltaPct)}
                </span>
                <span className="ml-auto font-mono text-sm text-foreground">
                  {formatINRCompact(category.monthly)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/5 border border-white/5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-deep to-gold"
                  style={{
                    width: `${(category.monthly / max) * 100}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 space-y-4">
        {insights.map((insight) => (
          <div key={insight.title} className="rounded-xl border border-white/5 bg-white/4 p-4 hover-lift hover-glow shadow-xs relative overflow-hidden transition-all duration-300">
            <div className="absolute inset-0 bg-radial-gradient(circle at top right, rgba(230,176,74,0.02), transparent 50%) pointer-events-none" />
            <div className={cn('flex items-center gap-2 text-sm font-semibold relative z-10', toneStyles[insight.tone].badge)}>
              {toneStyles[insight.tone].icon}
              {insight.title}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted font-light relative z-10">{insight.body}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
