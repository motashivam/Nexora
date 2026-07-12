/**
 * NEXORA WealthOS — Glass Morphism Tokens
 * Source of truth for all glass/frosted effects across the design system.
 */

export const glass = {
  /** Base glass: subtle depth, used for most cards */
  base: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
    border: '1px solid rgba(255,255,255,0.08)',
    backdropFilter: 'blur(20px) saturate(180%)',
    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
  },
  /** Elevated glass: higher contrast, used for modals/panels */
  elevated: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.04) 100%)',
    border: '1px solid rgba(255,255,255,0.12)',
    backdropFilter: 'blur(40px) saturate(200%)',
    WebkitBackdropFilter: 'blur(40px) saturate(200%)',
    boxShadow: '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
  },
  /** Gold-tinted glass: used for highlighted cards and CTAs */
  gold: {
    background:
      'linear-gradient(135deg, rgba(230,176,74,0.10) 0%, rgba(200,145,45,0.05) 100%)',
    border: '1px solid rgba(230,176,74,0.18)',
    backdropFilter: 'blur(24px) saturate(180%)',
    WebkitBackdropFilter: 'blur(24px) saturate(180%)',
    boxShadow:
      '0 8px 32px rgba(0,0,0,0.4), 0 0 40px rgba(230,176,74,0.08), inset 0 1px 0 rgba(230,176,74,0.12)',
  },
  /** Nav glass: for floating navigation bars */
  nav: {
    background: 'rgba(5,5,5,0.78)',
    border: '1px solid rgba(255,255,255,0.06)',
    backdropFilter: 'blur(32px) saturate(200%)',
    WebkitBackdropFilter: 'blur(32px) saturate(200%)',
    boxShadow: '0 1px 0 rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.4)',
  },
} as const;

export type GlassVariant = keyof typeof glass;
