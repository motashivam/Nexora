'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { chartTheme, palette } from '@/lib/design-tokens';
import type { CashflowPoint } from '@/types/wealth';

import { ChartTooltip } from './chart-tooltip';

const series = [
  { dataKey: 'invested', name: 'Invested', color: chartTheme.categorical[0] },
  { dataKey: 'essential', name: 'Essentials', color: chartTheme.categorical[1] },
  { dataKey: 'discretionary', name: 'Lifestyle', color: chartTheme.categorical[2] },
] as const;

/**
 * Monthly income allocation, stacked: invested first (pay yourself first),
 * then essentials, then lifestyle. Segment strokes in the card color form
 * the 2px surface gaps; only the topmost segment rounds its data end.
 */
export function CashflowChart({ data }: { data: CashflowPoint[] }) {
  return (
    <Card padding="lg" className="h-full">
      <SectionHeader
        as="h3"
        eyebrow="Module 1 · Cashflow"
        title="How each month was deployed"
        description="What was invested, what ran the household, what funded the lifestyle."
      />
      <div className="mt-6 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={22} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
            <CartesianGrid vertical={false} stroke={chartTheme.grid} />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              dy={8}
              tick={{ fill: chartTheme.axis, fontSize: 11 }}
            />
            <YAxis hide />
            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} content={<ChartTooltip />} />
            {series.map((entry, index) => (
              <Bar
                key={entry.dataKey}
                dataKey={entry.dataKey}
                name={entry.name}
                stackId="flow"
                fill={entry.color}
                stroke={palette.card}
                strokeWidth={1}
                radius={index === series.length - 1 ? [4, 4, 0, 0] : 0}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 flex flex-wrap gap-5">
        {series.map((entry) => (
          <span key={entry.dataKey} className="flex items-center gap-2 text-xs text-muted">
            <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
        ))}
      </div>
    </Card>
  );
}
