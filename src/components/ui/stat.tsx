import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface StatDelta {
  /** Signed, versus a named period — e.g. "+8.4% vs last quarter". */
  label: string;
  /** Picks the arrow glyph, independent of sentiment (down can be good). */
  direction?: 'up' | 'down' | 'flat';
  /** Picks the color: direction × whether that direction is good. */
  sentiment?: 'positive' | 'negative' | 'neutral';
}

export interface StatProps extends ComponentProps<'div'> {
  label: string;
  value: ReactNode;
  delta?: StatDelta;
  /** Quiet supporting line under the value (context, runway, threshold…). */
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
}

const valueSizes: Record<NonNullable<StatProps['size']>, string> = {
  sm: 'text-xl',
  md: 'text-3xl',
  lg: 'text-5xl',
};

const sentimentColor: Record<NonNullable<StatDelta['sentiment']>, string> = {
  positive: 'text-success',
  negative: 'text-danger',
  neutral: 'text-muted',
};

const directionIcon: Record<NonNullable<StatDelta['direction']>, ReactNode> = {
  up: <ArrowUpRight aria-hidden className="size-3.5" />,
  down: <ArrowDownRight aria-hidden className="size-3.5" />,
  flat: <Minus aria-hidden className="size-3.5" />,
};

/**
 * Stat tile — label · mono value · optional signed delta and hint.
 * Numerals wear IBM Plex Mono per the brand system; deltas always carry
 * a direction glyph so meaning never rides on color alone.
 */
export function Stat({ label, value, delta, hint, size = 'md', className, ...props }: StatProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)} {...props}>
      <p className="text-xs uppercase tracking-[0.22em] text-faint">{label}</p>
      <p className={cn('font-mono font-medium leading-none text-foreground', valueSizes[size])}>{value}</p>
      {delta ? (
        <p className={cn('flex items-center gap-1 text-xs', sentimentColor[delta.sentiment ?? 'neutral'])}>
          {directionIcon[delta.direction ?? 'flat']}
          <span>{delta.label}</span>
        </p>
      ) : null}
      {hint ? <p className="text-xs leading-5 text-faint">{hint}</p> : null}
    </div>
  );
}
