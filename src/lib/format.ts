/**
 * Numeric formatting for NEXORA — Indian numbering system throughout.
 * All money is INR; compact notation uses K / L (lakh) / Cr (crore).
 */

const inrFull = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const numberIN = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

const CRORE = 1e7;
const LAKH = 1e5;
const THOUSAND = 1e3;

function trimZero(text: string): string {
  return text.replace(/\.0+$/, '');
}

/** ₹12,40,000 — full Indian-grouped currency. */
export function formatINR(value: number): string {
  return inrFull.format(Math.round(value));
}

/** ₹82K · ₹4.9L · ₹1.25Cr — compact Indian currency for tiles and axes. */
export function formatINRCompact(value: number, digits = 1): string {
  const sign = value < 0 ? '−' : '';
  const abs = Math.abs(value);

  if (abs >= CRORE) return `${sign}₹${trimZero((abs / CRORE).toFixed(abs >= 100 * CRORE ? 0 : digits))}Cr`;
  if (abs >= LAKH) return `${sign}₹${trimZero((abs / LAKH).toFixed(digits))}L`;
  if (abs >= THOUSAND) return `${sign}₹${trimZero((abs / THOUSAND).toFixed(abs >= 10 * THOUSAND ? 0 : digits))}K`;
  return `${sign}₹${numberIN.format(abs)}`;
}

/** 12,40,000 — Indian-grouped plain number. */
export function formatNumber(value: number): string {
  return numberIN.format(Math.round(value));
}

/** 31% · 8.4% — value is the percentage itself (31 → "31%"). */
export function formatPercent(value: number, digits = 0): string {
  return `${trimZero(value.toFixed(digits))}%`;
}

/** +8.4% / −2.1% — signed delta for stat tiles (uses true minus). */
export function formatSignedPercent(value: number, digits = 1): string {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${trimZero(Math.abs(value).toFixed(digits))}%`;
}

/** 7.9/10 · 742/900 — score with its scale. */
export function formatScore(value: number, max = 10, digits = 1): string {
  return `${trimZero(value.toFixed(digits))}/${max}`;
}

/** "8 yrs" · "18 months" — coarse horizon labels for goals. */
export function formatYears(years: number): string {
  if (years < 2) return `${Math.round(years * 12)} months`;
  return `${trimZero(years.toFixed(1))} yrs`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
