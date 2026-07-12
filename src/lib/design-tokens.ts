/**
 * NEXORA WealthOS design tokens — TypeScript mirror of globals.css.
 *
 * Use these where CSS variables cannot reach: Recharts props, canvas,
 * framer-motion transition configs, SVG gradients, and server-generated
 * summaries. For class-based styling always prefer the Tailwind theme
 * utilities (bg-card, text-gold, rounded-card, shadow-glow, ease-luxury…).
 */

export const palette = {
  background: '#050505',
  surface: '#111111',
  card: '#161616',
  elevated: '#1c1c1c',

  gold: '#E6B04A',
  goldDeep: '#C8912D',
  goldBright: '#F4C56C',
  silver: '#D9D9D9',
  platinum: '#F3F4F6',

  foreground: '#F4F4F5',
  muted: '#B4B4B4',
  faint: '#8F8F8F',

  divider: 'rgba(255,255,255,0.08)',
  glow: 'rgba(230,176,74,0.15)',
  goldTint: 'rgba(230,176,74,0.08)',

  success: '#82B893',
  warning: '#D9A05B',
  danger: '#D47F72',
} as const;

/**
 * Chart color system — validated against the dataviz six checks on the
 * dark card surface (#161616): lightness band, chroma floor, CVD adjacent
 * separation, ≥3:1 contrast.
 *
 * `categorical` is validated for adjacent-assignment charts (donut, stacked
 * bar, line): assign slots strictly in order, never cycle, never skip.
 * For scatter/bubble charts (any pair can touch) slots 2↔4 collapse under
 * protanopia — use slots 1/3/5 only, or add direct labels.
 *
 * Brand gold (#E6B04A) is intentionally NOT a series color: it sits above
 * the dark-mode lightness band and is reserved for UI accents, hero
 * highlights, and the "current period" emphasis in sparklines.
 */
export const chartTheme = {
  categorical: ['#BE8A28', '#5B8FD4', '#C07A50', '#8F7BC9', '#54A464', '#2B9DC2'],
  sequentialGold: ['#F6E3BC', '#F4C56C', '#C8912D', '#9A6E1F', '#6E4E15'],
  diverging: { positive: '#BE8A28', negative: '#5B8FD4', midpoint: '#8A8F98' },
  status: { good: '#82B893', warning: '#D9A05B', danger: '#D47F72' },
  deEmphasis: '#8F8F8F',
  accent: '#E6B04A',
  grid: 'rgba(255,255,255,0.06)',
  axis: '#8F8F8F',
  tooltipSurface: '#1C1C1C',
} as const;

/** Pixel radii for SVG/canvas parity with --radius-* tokens. */
export const radii = { card: 28, tile: 20, field: 16 } as const;

export const shadows = {
  card: '0 20px 80px rgba(0,0,0,0.35)',
  glow: '0 0 40px rgba(230,176,74,0.12)',
  glowStrong: '0 0 80px rgba(230,176,74,0.22)',
} as const;

/** Motion primitives — the canonical values behind src/lib/motion.ts. */
export const easing = {
  luxury: [0.22, 1, 0.36, 1] as [number, number, number, number],
} as const;

export const durations = { fast: 0.25, base: 0.5, slow: 0.8 } as const;

export const brand = {
  name: 'NEXORA',
  product: 'WealthOS',
  wordmark: 'NEXORA',
  tagline: 'Innovating Tomorrow, Today.',
  positioning: 'A Digital Private Banker available 24x7 for every customer.',
  traits: ['metallic gradients', 'architectural monogram', 'orbital precision', 'luxury minimalism'],
} as const;

export const moduleLabels = [
  'Wealth Dashboard',
  'AI Wealth Avatar',
  'Goal Planning Engine',
  'Spending Intelligence',
  'Investment Intelligence',
  'RM Escalation',
  'Market Awareness',
  'Notifications Engine',
  'Financial Health Engine',
] as const;

/** Legacy aggregate export — prefer the named exports above. */
export const designTokens = {
  colors: palette,
  brand,
  typography: {
    heading: 'var(--font-sans)',
    body: 'var(--font-sans)',
    numeric: 'var(--font-mono)',
  },
} as const;
