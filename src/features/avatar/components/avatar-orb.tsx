'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Globe2, Mic, Sparkles, Volume2, type LucideIcon } from 'lucide-react';

import type { AvatarState } from '@/store/avatar-store';
import { cn } from '@/lib/utils';

interface StateConfig {
  label: string;
  caption: string;
  icon: LucideIcon;
  ringDuration: number;
  ringClass: string;
  coreScale: number[];
  coreDuration: number;
  glow: string;
}

const STATE_CONFIG: Record<AvatarState, StateConfig> = {
  idle: {
    label: 'Idle',
    caption: 'Awaiting your next question',
    icon: Sparkles,
    ringDuration: 26,
    ringClass: 'border-gold/20',
    coreScale: [1, 1.025, 1],
    coreDuration: 4.2,
    glow: 'shadow-[0_0_70px_rgba(230,176,74,0.16)]',
  },
  listening: {
    label: 'Listening',
    caption: 'Hearing you out, carefully',
    icon: Mic,
    ringDuration: 9,
    ringClass: 'border-gold/50',
    coreScale: [1, 1.06, 1],
    coreDuration: 1.5,
    glow: 'shadow-[0_0_90px_rgba(230,176,74,0.3)]',
  },
  thinking: {
    label: 'Thinking',
    caption: 'Reading your full financial context',
    icon: Globe2,
    ringDuration: 5.5,
    ringClass: 'border-silver/40',
    coreScale: [1, 1.015, 1],
    coreDuration: 2.2,
    glow: 'shadow-[0_0_80px_rgba(217,217,217,0.18)]',
  },
  speaking: {
    label: 'Speaking',
    caption: 'Responding as your private banker',
    icon: Volume2,
    ringDuration: 13,
    ringClass: 'border-gold-bright/50',
    coreScale: [1, 1.045, 1],
    coreDuration: 1.9,
    glow: 'shadow-[0_0_95px_rgba(230,176,74,0.26)]',
  },
};

/**
 * Nexora's visual identity — a layered orb echoing the logo's orbital
 * ring and satellite dot. Every layer's cadence is driven by the avatar
 * state; prefers-reduced-motion renders it still.
 */
export function AvatarOrb({ state, className }: { state: AvatarState; className?: string }) {
  const reduced = useReducedMotion();
  const config = STATE_CONFIG[state];
  const Icon = config.icon;

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className="relative size-64 md:size-72">
        {/* Ambient bloom */}
        <motion.div
          aria-hidden
          className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(230,176,74,0.14),transparent_62%)]"
          animate={reduced ? undefined : { opacity: [0.55, 0.95, 0.55], scale: [0.97, 1.05, 0.97] }}
          transition={{ duration: config.coreDuration * 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Orbital ring with satellite dot (the logo's orbit) */}
        <motion.div
          aria-hidden
          className={cn('absolute inset-0 rounded-full border border-dashed', config.ringClass)}
          animate={reduced ? undefined : { rotate: 360 }}
          transition={{ duration: config.ringDuration, repeat: Infinity, ease: 'linear' }}
        >
          <span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_12px_rgba(230,176,74,0.8)]" />
        </motion.div>

        {/* Counter-rotating silver arc */}
        <motion.div
          aria-hidden
          className="absolute inset-4 rounded-full border border-white/10 border-l-transparent border-t-transparent"
          animate={reduced ? undefined : { rotate: -360 }}
          transition={{ duration: config.ringDuration * 1.7, repeat: Infinity, ease: 'linear' }}
        />

        {/* Speaking: concentric pulses */}
        {state === 'speaking' && !reduced
          ? [0, 0.85].map((delay) => (
              <motion.span
                key={delay}
                aria-hidden
                className="absolute inset-6 rounded-full border border-gold/35"
                initial={{ scale: 0.92, opacity: 0.7 }}
                animate={{ scale: 1.35, opacity: 0 }}
                transition={{ duration: 1.7, repeat: Infinity, ease: 'easeOut', delay }}
              />
            ))
          : null}

        {/* Thinking: three orbiting silver motes */}
        {state === 'thinking' && !reduced ? (
          <motion.div
            aria-hidden
            className="absolute inset-8"
            animate={{ rotate: 360 }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
          >
            {[0, 120, 240].map((angle) => (
              <span key={angle} className="absolute inset-0" style={{ transform: `rotate(${angle}deg)` }}>
                <span className="absolute left-1/2 top-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-silver/70" />
              </span>
            ))}
          </motion.div>
        ) : null}

        {/* Core */}
        <motion.div
          className={cn(
            'absolute inset-9 rounded-full border border-gold/25 bg-[radial-gradient(circle_at_36%_30%,rgba(244,197,108,0.55),rgba(230,176,74,0.18)_42%,rgba(12,10,5,0.95)_75%)]',
            config.glow,
          )}
          animate={reduced ? undefined : { scale: config.coreScale }}
          transition={{ duration: config.coreDuration, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="flex h-full flex-col items-center justify-center gap-2.5">
            <Icon aria-hidden className="size-7 text-gold-bright" />
            <span className="text-[10px] uppercase tracking-[0.32em] text-silver">{config.label}</span>
          </div>
        </motion.div>
      </div>

      <p aria-live="polite" className="mt-6 text-sm text-muted">
        {config.caption}
      </p>
    </div>
  );
}
