/**
 * NEXORA WealthOS — Motion / Animation Tokens
 * Framer Motion presets for consistent, premium-feel animations.
 */

import type { Transition, Variants } from 'framer-motion';

// ─── Easing curves ───────────────────────────────────────────────

export const ease = {
  /** Luxury decelerate — fast in, slow settle (Apple-style) */
  luxury: [0.22, 1, 0.36, 1] as [number, number, number, number],
  /** Spring in — slight overshoot for interactive elements */
  spring: [0.34, 1.56, 0.64, 1] as [number, number, number, number],
  /** Standard ease — for subtle transitions */
  standard: [0.4, 0, 0.2, 1] as [number, number, number, number],
  /** Sharp — for immediate feedback (hover states) */
  sharp: [0.0, 0.0, 0.2, 1] as [number, number, number, number],
} as const;

// ─── Duration scale ──────────────────────────────────────────────

export const duration = {
  instant: 0.08,
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
  cinematic: 0.7,
} as const;

// ─── Spring configs ──────────────────────────────────────────────

export const spring = {
  gentle: { type: 'spring', stiffness: 200, damping: 30 } as Transition,
  snappy: { type: 'spring', stiffness: 400, damping: 35 } as Transition,
  bouncy: { type: 'spring', stiffness: 300, damping: 20 } as Transition,
  slow: { type: 'spring', stiffness: 100, damping: 25 } as Transition,
} as const;

// ─── Reusable Variants ───────────────────────────────────────────

/** Fade + rise — for cards entering the viewport */
export const fadeRise: Variants = {
  hidden: { opacity: 0, y: 24, filter: 'blur(4px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: duration.slow, ease: ease.luxury },
  },
};

/** Scale in — for modals and overlays */
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: duration.normal, ease: ease.luxury },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: { duration: duration.fast, ease: ease.sharp },
  },
};

/** Slide up — for bottom drawers and mobile nav */
export const slideUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.slow, ease: ease.luxury },
  },
  exit: {
    opacity: 0,
    y: 20,
    transition: { duration: duration.fast, ease: ease.sharp },
  },
};

/** Stagger container — animates children in sequence */
export const staggerContainer = (staggerChildren = 0.06): Variants => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren,
      delayChildren: 0.05,
    },
  },
});

/** Number count-up — for metric displays */
export const countUp = {
  initial: 0,
  transition: { duration: 1.4, ease: ease.luxury },
};

/** Pulse glow — for the AI avatar listening state */
export const pulseGlow: Variants = {
  idle: { opacity: 0.15, scale: 1 },
  active: {
    opacity: [0.15, 0.35, 0.15],
    scale: [1, 1.08, 1],
    transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
  },
};
