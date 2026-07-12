'use client';

import { useId, useMemo, useState } from 'react';
import { Area, AreaChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ScoreRing } from '@/components/ui/score-ring';
import { SectionHeader } from '@/components/ui/section-header';
import { ChartTooltip } from '@/features/dashboard/components/chart-tooltip';
import { chartTheme, palette } from '@/lib/design-tokens';
import { formatINR, formatINRCompact } from '@/lib/format';
import { projectTrajectory, recomputePlan } from '@/services/goal-engine';
import type { GoalPlan } from '@/types/goals';

const STATUS_META: Record<GoalPlan['status'], { label: string; tone: 'success' | 'warning' | 'danger' }> = {
  'on-track': { label: 'On track', tone: 'success' },
  stretch: { label: 'Stretch', tone: 'warning' },
  'off-track': { label: 'Needs attention', tone: 'danger' },
};

/** Module 3 — the goal cockpit: plan numbers left, what-if lever right. */
export function GoalPlanner({ plan, monthlySurplus }: { plan: GoalPlan; monthlySurplus: number }) {
  const sliderId = useId();
  const [whatIfMonthly, setWhatIfMonthly] = useState(plan.monthlyCommitment);

  const sliderMax = useMemo(() => {
    const raw = Math.max(plan.requiredMonthly * 1.5, monthlySurplus * 1.2, plan.monthlyCommitment * 2, 10_000);
    return Math.ceil(raw / 5000) * 5000;
  }, [plan.requiredMonthly, plan.monthlyCommitment, monthlySurplus]);

  const scenario = useMemo(() => recomputePlan(plan, whatIfMonthly), [plan, whatIfMonthly]);

  const chartData = useMemo(() => {
    const baseline = projectTrajectory(plan, plan.monthlyCommitment);
    const adjusted = projectTrajectory(plan, whatIfMonthly);
    return baseline.map((point, index) => ({
      year: String(point.year),
      'Current plan': point.value,
      'What-if': adjusted[index]?.value ?? point.value,
    }));
  }, [plan, whatIfMonthly]);

  const statusMeta = STATUS_META[plan.status];
  const scenarioMeta = STATUS_META[scenario.status];
  const probabilityTone =
    scenario.probabilityPct >= 70 ? 'success' : scenario.probabilityPct >= 45 ? 'warning' : 'danger';

  return (
    <Card padding="lg">
      <SectionHeader
        as="h3"
        eyebrow="Module 3 · Goal Planning Engine"
        title={plan.title}
        description={plan.description}
        action={
          <Badge tone={statusMeta.tone} withDot>
            {statusMeta.label}
          </Badge>
        }
      />

      <div className="mt-8 grid gap-10 lg:grid-cols-[0.95fr_1.05fr]">
        {/* The plan as it stands */}
        <div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-faint">Target corpus</dt>
              <dd className="mt-1 font-mono text-xl text-foreground">{formatINRCompact(plan.targetCorpus)}</dd>
              <p className="mt-0.5 text-xs text-faint">by {plan.targetYear} · inflation-adjusted</p>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-faint">Horizon</dt>
              <dd className="mt-1 font-mono text-xl text-foreground">{plan.horizonYears} yrs</dd>
              <p className="mt-0.5 text-xs text-faint">assumes {plan.expectedReturnPct}% p.a.</p>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-faint">Required monthly</dt>
              <dd className="mt-1 font-mono text-xl text-gold">{formatINRCompact(plan.requiredMonthly)}</dd>
              <p className="mt-0.5 text-xs text-faint">to land the target on time</p>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-faint">Flowing in today</dt>
              <dd className="mt-1 font-mono text-xl text-foreground">{formatINRCompact(plan.monthlyCommitment)}</dd>
              <p className="mt-0.5 text-xs text-faint">
                {plan.completionYear ? `reaches target ~${plan.completionYear}` : 'target beyond 40 years'}
              </p>
            </div>
          </dl>

          <div className="mt-7">
            <div className="mb-2 flex items-baseline justify-between">
              <p className="text-xs text-muted">Projected at current pace</p>
              <p className="font-mono text-xs text-foreground">
                {formatINRCompact(plan.projectedCorpus)} · {plan.progressPct}%
              </p>
            </div>
            <Progress value={plan.progressPct} tone={statusMeta.tone === 'danger' ? 'danger' : statusMeta.tone === 'warning' ? 'warning' : 'gold'} />
            <p className="mt-2 text-xs leading-5 text-faint">
              Earmarked today: {formatINR(plan.currentCorpus)} · already invested toward this goal.
            </p>
          </div>
        </div>

        {/* What-if lever */}
        <div className="rounded-2xl glass-elevated border-white/5 p-6 hover-glow relative overflow-hidden">
          <div className="absolute inset-0 bg-radial-gradient(circle at top right, rgba(230,176,74,0.03), transparent 60%) pointer-events-none" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-gold-deep">What-if scenario</p>
              <label htmlFor={sliderId} className="mt-1 block text-sm text-muted">
                If you invested{' '}
                <span className="font-mono text-base text-foreground">{formatINRCompact(whatIfMonthly)}</span>
                <span className="text-faint">/month</span>
              </label>
            </div>
            <div className="flex items-center gap-3">
              <ScoreRing
                value={scenario.probabilityPct}
                max={100}
                displayValue={`${scenario.probabilityPct}%`}
                label="Probability"
                tone={probabilityTone}
                size={104}
              />
            </div>
          </div>

          <input
            id={sliderId}
            type="range"
            min={0}
            max={sliderMax}
            step={1000}
            value={whatIfMonthly}
            onChange={(event) => setWhatIfMonthly(Number(event.target.value))}
            className="mt-4 w-full accent-gold"
            aria-valuetext={`${formatINR(whatIfMonthly)} per month`}
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-faint">
            <span>₹0</span>
            <span>{formatINRCompact(sliderMax)}</span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted">
            <span>
              Projected: <span className="font-mono text-foreground">{formatINRCompact(scenario.projectedCorpus)}</span>
            </span>
            <span>
              Lands:{' '}
              <span className="font-mono text-foreground">
                {scenario.completionYear ? `~${scenario.completionYear}` : 'beyond 40 yrs'}
              </span>
            </span>
            <Badge tone={scenarioMeta.tone} withDot>
              {scenarioMeta.label}
            </Badge>
          </div>

          <div className="mt-5 h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
                <defs>
                  <linearGradient id="goal-whatif-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartTheme.categorical[0]} stopOpacity={0.32} />
                    <stop offset="100%" stopColor={chartTheme.categorical[0]} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="year"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: chartTheme.axis, fontSize: 10 }}
                  interval="preserveStartEnd"
                />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: chartTheme.grid }} />
                <ReferenceLine
                  y={plan.targetCorpus}
                  stroke={palette.gold}
                  strokeDasharray="4 4"
                  label={{
                    value: `Target ${formatINRCompact(plan.targetCorpus)}`,
                    position: 'insideTopRight',
                    fill: palette.gold,
                    fontSize: 10,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Current plan"
                  stroke={chartTheme.deEmphasis}
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                  fill="none"
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="What-if"
                  stroke={chartTheme.categorical[0]}
                  strokeWidth={2}
                  fill="url(#goal-whatif-fill)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center gap-5 text-xs text-muted">
            <span className="flex items-center gap-2">
              <span aria-hidden className="h-0.5 w-5 rounded-full" style={{ backgroundColor: chartTheme.categorical[0] }} />
              What-if
            </span>
            <span className="flex items-center gap-2">
              <span
                aria-hidden
                className="h-0.5 w-5 rounded-full"
                style={{
                  backgroundImage: `repeating-linear-gradient(90deg, ${chartTheme.deEmphasis} 0 5px, transparent 5px 9px)`,
                }}
              />
              Current plan
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
