import type { Transition, Variants } from 'framer-motion';

/**
 * Shared motion vocabulary — calm, weighted, luxurious.
 * Reveals rise slowly and settle without bounce; nothing snaps or flashes.
 */

export const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const DURATIONS = { fast: 0.25, base: 0.5, slow: 0.8 } as const;

export const transitionBase: Transition = { duration: DURATIONS.base, ease: EASE_LUXURY };

export const fadeRise: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: transitionBase },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: DURATIONS.slow, ease: EASE_LUXURY } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: { opacity: 1, scale: 1, transition: transitionBase },
};

/** Parent orchestration: children with fadeRise/scaleIn reveal in sequence. */
export function staggerContainer(stagger = 0.08, delayChildren = 0): Variants {
  return {
    hidden: {},
    visible: { transition: { staggerChildren: stagger, delayChildren } },
  };
}

/** Standard whileInView viewport config — reveal once, slightly early. */
export const viewportOnce = { once: true, margin: '-80px' } as const;
