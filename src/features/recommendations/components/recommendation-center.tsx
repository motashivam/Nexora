import {
  AlertTriangle,
  CreditCard,
  Droplets,
  Landmark,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Divider } from '@/components/ui/divider';
import { SectionHeader } from '@/components/ui/section-header';
import type { NotificationItem, Recommendation } from '@/types/recommendations';

const DOMAIN_ICONS: Record<Recommendation['domain'], LucideIcon> = {
  spending: Wallet,
  investment: TrendingUp,
  debt: CreditCard,
  liquidity: Droplets,
  protection: ShieldCheck,
  advisory: Landmark,
};

const PRIORITY_META: Record<Recommendation['priority'], { label: string; tone: 'danger' | 'warning' | 'neutral' }> = {
  high: { label: 'High priority', tone: 'danger' },
  medium: { label: 'Medium', tone: 'warning' },
  low: { label: 'Low', tone: 'neutral' },
};

const NOTIFICATION_META: Record<NotificationItem['kind'], { icon: LucideIcon; className: string }> = {
  alert: { icon: AlertTriangle, className: 'text-warning' },
  insight: { icon: Lightbulb, className: 'text-silver' },
  celebration: { icon: Sparkles, className: 'text-success' },
};

/** Modules 4/5/8 — quantified next moves on the left, proactive feed on the right. */
export function RecommendationCenter({
  recommendations,
  notifications,
}: {
  recommendations: Recommendation[];
  notifications: NotificationItem[];
}) {
  return (
    <Card padding="lg">
      <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <SectionHeader
            as="h3"
            eyebrow="Module 5 · Recommendation Engine"
            title="What Nexora would do next"
            description="Spending and investment intelligence, ranked and quantified — the same moves the avatar will reference in conversation."
            action={
              <Badge tone="gold" withDot>
                {recommendations.length} active
              </Badge>
            }
          />
          <ul className="mt-6 space-y-3">
            {recommendations.map((rec) => {
              const Icon = DOMAIN_ICONS[rec.domain];
              const priority = PRIORITY_META[rec.priority];
              return (
                <li key={rec.id} className="rounded-xl border border-white/5 bg-white/4 p-5 hover-lift hover-glow shadow-xs relative overflow-hidden transition-all duration-300">
                  <div className="absolute inset-0 bg-radial-gradient(circle at top right, rgba(230,176,74,0.02), transparent 50%) pointer-events-none" />
                  <div className="flex flex-wrap items-center gap-3 relative z-10">
                    <span className="flex size-9 items-center justify-center rounded-full border border-gold/20 bg-gold-tint">
                      <Icon aria-hidden className="size-4 text-gold glow-pulse" />
                    </span>
                    <h4 className="min-w-0 flex-1 text-sm font-semibold text-foreground">{rec.title}</h4>
                    <Badge tone={priority.tone}>{priority.label}</Badge>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted font-light relative z-10">{rec.body}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 relative z-10 pt-2 border-t border-white/5">
                    <span className="font-mono text-xs text-gold font-medium">{rec.impact}</span>
                    <span className="text-xs text-faint hover:text-gold transition-colors duration-200 cursor-pointer">{rec.actionLabel} →</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lg:border-l lg:border-divider lg:pl-10">
          <SectionHeader
            as="h3"
            eyebrow="Module 8 · Notifications Engine"
            title="Proactive nudges"
            description="Nexora watches the numbers between conversations."
          />
          <ul className="mt-6">
            {notifications.map((item, index) => {
              const meta = NOTIFICATION_META[item.kind];
              const Icon = meta.icon;
              return (
                <li key={item.id}>
                  {index > 0 ? <Divider className="my-4" /> : null}
                  <div className="flex gap-3.5">
                    <Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${meta.className}`} />
                    <div className="min-w-0">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="text-sm font-medium text-foreground">{item.title}</p>
                        <span className="shrink-0 font-mono text-[10px] text-faint">{item.ageLabel}</span>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-muted">{item.body}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Card>
  );
}
