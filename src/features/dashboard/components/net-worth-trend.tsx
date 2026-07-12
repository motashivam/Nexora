'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { chartTheme, palette } from '@/lib/design-tokens';
import { formatINRCompact, formatSignedPercent } from '@/lib/format';
import type { TrendPoint } from '@/types/wealth';

import { ChartTooltip } from './chart-tooltip';

/** Net worth over the last 8 months — the dashboard's hero chart. */
export function NetWorthTrend({ data, deltaPct }: { data: TrendPoint[]; deltaPct: number }) {
  const last = data[data.length - 1];

  return (
    <Card variant="luxury" padding="lg" className="h-full">
      <SectionHeader
        as="h3"
        eyebrow="Module 1 · Net Worth"
        title="Your wealth trajectory"
        description="Assets minus liabilities, tracked monthly."
        action={
          <Badge tone={deltaPct >= 0 ? 'success' : 'danger'}>
            {formatSignedPercent(deltaPct)} QoQ
          </Badge>
        }
      />
      <div className="mt-6 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 26, right: 58, bottom: 0, left: 12 }}>
            <defs>
              <linearGradient id="netWorthFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette.gold} stopOpacity={0.2} />
                <stop offset="100%" stopColor={palette.gold} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={chartTheme.grid} />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              dy={8}
              tick={{ fill: chartTheme.axis, fontSize: 11 }}
            />
            <YAxis hide domain={['auto', 'auto']} />
            <Tooltip
              cursor={{ stroke: 'rgba(255,255,255,0.15)', strokeWidth: 1 }}
              content={<ChartTooltip />}
            />
            <Area
              type="monotone"
              dataKey="value"
              name="Net worth"
              stroke={palette.gold}
              strokeWidth={2}
              fill="url(#netWorthFill)"
              activeDot={{ r: 4.5, fill: palette.gold, stroke: palette.card, strokeWidth: 2 }}
            />
            {last ? (
              <ReferenceDot
                x={last.month}
                y={last.value}
                r={4.5}
                fill={palette.gold}
                stroke={palette.card}
                strokeWidth={2}
                label={{
                  value: formatINRCompact(last.value),
                  position: 'top',
                  fill: palette.foreground,
                  fontSize: 12,
                  fontFamily: 'var(--font-plex-mono)',
                }}
              />
            ) : null}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
