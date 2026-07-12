'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';

import { palette } from '@/lib/design-tokens';
import { clamp } from '@/lib/format';
import { EASE_LUXURY } from '@/lib/motion';
import { cn } from '@/lib/utils';

type RingTone = 'gold' | 'success' | 'warning' | 'danger';

const toneColor: Record<RingTone, { stroke: string; glow: string }> = {
  gold: { stroke: palette.gold, glow: 'drop-shadow(0 0 14px rgba(230,176,74,0.35))' },
  success: { stroke: palette.success, glow: 'drop-shadow(0 0 14px rgba(130,184,147,0.3))' },
  warning: { stroke: palette.warning, glow: 'drop-shadow(0 0 14px rgba(217,160,91,0.3))' },
  danger: { stroke: palette.danger, glow: 'drop-shadow(0 0 14px rgba(212,127,114,0.3))' },
};

export interface ScoreRingProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  tone?: RingTone;
  /** Short name under the value — "Health Score", "Goal Probability"… */
  label?: string;
  /** Override the center text (defaults to the raw value). */
  displayValue?: string;
  className?: string;
}

/**
 * Radial score gauge. The unfilled track is a faint step of the same hue
 * (tone-on-tone); the gold tone sweeps a bright→deep metallic gradient.
 */
export function ScoreRing({
  value,
  max = 100,
  size = 170,
  strokeWidth = 10,
  tone = 'gold',
  label,
  displayValue,
  className,
}: ScoreRingProps) {
  const gradientId = useId();
  const prefersReducedMotion = useReducedMotion();

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = max === 0 ? 0 : clamp(value, 0, max) / max;
  const offset = circumference * (1 - ratio);
  const { stroke, glow } = toneColor[tone];
  const useGradient = tone === 'gold';

  return (
    <div
      role="img"
      aria-label={`${label ?? 'Score'}: ${displayValue ?? `${value} of ${max}`}`}
      className={cn('relative inline-flex items-center justify-center', className)}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {useGradient ? (
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.goldBright} />
              <stop offset="55%" stopColor={palette.gold} />
              <stop offset="100%" stopColor={palette.goldDeep} />
            </linearGradient>
          </defs>
        ) : null}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeOpacity={0.14}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={useGradient ? `url(#${gradientId})` : stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: prefersReducedMotion ? 0 : 1.2, ease: EASE_LUXURY }}
          style={{ filter: glow }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-3xl font-medium leading-none text-foreground">
          {displayValue ?? value}
        </span>
        {label ? (
          <span className="mt-2 max-w-[70%] text-[10px] uppercase leading-4 tracking-[0.2em] text-faint">
            {label}
          </span>
        ) : null}
      </div>
    </div>
  );
}
