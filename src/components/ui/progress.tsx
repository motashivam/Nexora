import type { ComponentProps } from 'react';

import { clamp } from '@/lib/format';
import { cn } from '@/lib/utils';

type ProgressTone = 'gold' | 'silver' | 'success' | 'warning' | 'danger';

/** Track is a faint step of the fill's own hue (tone-on-tone), never gray. */
const toneStyles: Record<ProgressTone, { fill: string; track: string }> = {
  gold: { fill: 'bg-gold shadow-[0_0_16px_rgba(230,176,74,0.35)]', track: 'bg-gold/15' },
  silver: { fill: 'bg-silver', track: 'bg-white/10' },
  success: { fill: 'bg-success', track: 'bg-success/15' },
  warning: { fill: 'bg-warning', track: 'bg-warning/15' },
  danger: { fill: 'bg-danger', track: 'bg-danger/15' },
};

export interface ProgressProps extends Omit<ComponentProps<'div'>, 'children'> {
  value: number;
  max?: number;
  tone?: ProgressTone;
  size?: 'sm' | 'md';
  /** Renders a header row: label left, formatted value right. */
  label?: string;
  /** Right-side value text shown when a label is present. */
  valueText?: string;
}

export function Progress({
  value,
  max = 100,
  tone = 'gold',
  size = 'md',
  label,
  valueText,
  className,
  ...props
}: ProgressProps) {
  const clamped = clamp(value, 0, max);
  const percent = max === 0 ? 0 : (clamped / max) * 100;
  const styles = toneStyles[tone];

  return (
    <div className={cn('w-full', className)} {...props}>
      {label ? (
        <div className="mb-2 flex items-baseline justify-between gap-4">
          <span className="text-xs uppercase tracking-[0.2em] text-faint">{label}</span>
          {valueText ? <span className="font-mono text-xs text-muted">{valueText}</span> : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-label={label}
        aria-valuetext={valueText}
        className={cn('w-full overflow-hidden rounded-full', size === 'sm' ? 'h-1.5' : 'h-2.5', styles.track)}
      >
        <div
          className={cn('h-full rounded-full transition-[width] duration-700 ease-luxury', styles.fill)}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
