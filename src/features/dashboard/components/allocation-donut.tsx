'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { chartTheme, palette } from '@/lib/design-tokens';
import { formatINRCompact } from '@/lib/format';
import type { AssetSlice } from '@/types/wealth';

import { ChartTooltip } from './chart-tooltip';

/**
 * Asset allocation donut. Slices take categorical slots strictly in the
 * assets' fixed order; the 2px card-colored stroke is the surface gap
 * that separates touching marks.
 */
export function AllocationDonut({ assets }: { assets: AssetSlice[] }) {
  const slices = assets.filter((slice) => slice.value > 0);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);

  return (
    <Card padding="lg" className="h-full">
      <SectionHeader
        as="h3"
        eyebrow="Module 1 · Assets"
        title="Where your wealth sits"
        description="Savings, deposits, market investments, gold, and insurance value."
      />
      <div className="mt-6 grid items-center gap-6 sm:grid-cols-[220px_1fr]">
        <div className="relative mx-auto h-55 w-55">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={slices}
                dataKey="value"
                nameKey="label"
                innerRadius="68%"
                outerRadius="94%"
                startAngle={90}
                endAngle={-270}
                stroke={palette.card}
                strokeWidth={2}
              >
                {slices.map((slice, index) => (
                  <Cell
                    key={slice.key}
                    fill={chartTheme.categorical[index % chartTheme.categorical.length]}
                  />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-2xl font-medium text-foreground">{formatINRCompact(total)}</span>
            <span className="mt-1 text-[10px] uppercase tracking-[0.2em] text-faint">Total assets</span>
          </div>
        </div>

        <ul className="space-y-3">
          {slices.map((slice, index) => (
            <li key={slice.key} className="flex items-center gap-3 text-sm">
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: chartTheme.categorical[index % chartTheme.categorical.length] }}
              />
              <span className="text-muted">{slice.label}</span>
              <span className="ml-auto font-mono text-foreground">{formatINRCompact(slice.value)}</span>
              <span className="w-10 text-right font-mono text-xs text-faint">
                {total > 0 ? Math.round((slice.value / total) * 100) : 0}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
