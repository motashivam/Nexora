/** Modules 4/5/8 — Recommendation + Notifications Engine domain types. */

export type RecommendationDomain = 'spending' | 'investment' | 'debt' | 'liquidity' | 'protection' | 'advisory';

export type RecommendationPriority = 'high' | 'medium' | 'low';

export interface Recommendation {
  id: string;
  domain: RecommendationDomain;
  priority: RecommendationPriority;
  title: string;
  body: string;
  /** Quantified effect, e.g. "Frees ₹4.2K/month". */
  impact: string;
  actionLabel: string;
}

export interface NotificationItem {
  id: string;
  kind: 'alert' | 'insight' | 'celebration';
  title: string;
  body: string;
  /** Deterministic relative age, e.g. "2h ago". */
  ageLabel: string;
}
