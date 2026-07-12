import Link from 'next/link';
import { ArrowRight, Mic, ShieldCheck } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScoreRing } from '@/components/ui/score-ring';
import { Stat } from '@/components/ui/stat';
import { formatINRCompact } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { FinancialProfile, Persona } from '@/types/wealth';

import { CustomerSwitcher } from './customer-switcher';

/** Opening view: personalized greeting, identity badges, and the health snapshot. */
export function DashboardHero({
  profile,
  personas,
}: {
  profile: FinancialProfile;
  personas: Persona[];
}) {
  const { customer, metrics } = profile;
  const [firstName, ...rest] = profile.displayName.split(' ');
  const lastName = rest.join(' ');

  return (
    <section className="grid-overlay relative overflow-hidden border-b border-white/5 bg-gradient-to-b from-[#060606] to-background py-8 sm:py-12 md:py-16">
      <div className="absolute inset-x-0 top-0 h-[400px] bg-[radial-gradient(circle_at_top,rgba(230,176,74,0.14),transparent_60%)] pointer-events-none" />
      <div className="relative mx-auto grid max-w-7xl gap-8 px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-10">
        <div className="flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="size-2 rounded-full bg-gold glow-pulse" />
            <p className="text-[10px] font-bold uppercase tracking-[0.38em] text-gold-deep">
              Wealth Hub · Customer 360
            </p>
          </div>
          
          <h1 className="text-3xl font-semibold leading-[1.15] md:text-5xl lg:text-6xl tracking-tight">
            Hello {profile.firstName}, <span className="gold-shimmer">your financial world</span> in one view.
          </h1>
          <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-muted font-light">
            Income of <strong className="text-foreground font-semibold">{formatINRCompact(metrics.monthlyIncome)}</strong> a month, <strong className="text-foreground font-semibold">{formatINRCompact(metrics.monthlySurplus)}</strong> surplus after spending, and a <strong className="text-gold font-medium">{customer.primaryGoal.toLowerCase()} goal</strong> on the horizon. Nexora analyzes all signals to guide you.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {profile.persona ? <Badge tone="neutral">{profile.persona.segment}</Badge> : null}
            <Badge tone="silver">{customer.riskProfile} risk</Badge>
            <Badge tone="gold">{customer.primaryGoal}</Badge>
            {profile.isHni ? <Badge tone="outline">Private Client</Badge> : null}
          </div>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link href="/?tab=avatar&customer=CUST_10002" className={cn(buttonVariants({ variant: 'primary', size: 'md' }), 'shadow-glow hover:shadow-glow-strong transition-all duration-350 hover:scale-[1.02]')}>
              Ask Nexora
              <ArrowRight className="size-4 ml-1" />
            </Link>
            <Link href="/?tab=avatar&customer=CUST_10002" className={cn(buttonVariants({ variant: 'secondary', size: 'md' }), 'hover:border-gold/30 hover:bg-white/8 transition-all duration-350 hover:scale-[1.02]')}>
              <Mic className="size-4 mr-1 text-gold" />
              Start Voice Advisory
            </Link>
          </div>
        </div>

        <Card variant="luxury" padding="lg" className="self-start w-full relative z-10 glass-gold hover-glow">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.34em] text-gold-deep">Viewing Profile</span>
            <CustomerSwitcher
              personas={personas}
              activeCustomerId={customer.id}
              activeFirstName={firstName}
              activeLastName={lastName}
            />
          </div>
          
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-8 md:gap-10">
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-gold/5 blur-md" />
              <ScoreRing
                value={metrics.healthScore}
                max={metrics.healthMax}
                displayValue={String(metrics.healthScore)}
                label={`Health · ${metrics.healthMax}`}
                size={160}
              />
            </div>
            <div className="w-full sm:w-auto grid grid-cols-3 sm:flex sm:flex-col gap-4 sm:gap-6 border-t border-white/5 sm:border-t-0 sm:border-l sm:border-white/5 pt-4 sm:pt-0 sm:pl-8">
              <Stat size="sm" label="Net Worth" value={formatINRCompact(metrics.netWorth)} className="text-center sm:text-left" />
              <Stat size="sm" label="Total Assets" value={formatINRCompact(metrics.totalAssets)} className="text-center sm:text-left" />
              <Stat size="sm" label="Monthly Surplus" value={formatINRCompact(metrics.monthlySurplus)} className="text-center sm:text-left" />
            </div>
          </div>
          
          {profile.persona ? (
            <p className="mt-6 text-xs text-muted leading-relaxed font-light border-t border-white/5 pt-4">
              {profile.persona.blurb}
            </p>
          ) : null}
          
          <div className="mt-5 flex items-center gap-3 rounded-lg border border-gold/15 bg-gold-tint/40 px-4 py-3.5 text-xs text-[#E7D3A3] backdrop-blur-xs">
            <ShieldCheck aria-hidden className="size-4 shrink-0 text-gold glow-pulse" />
            Unified account, liability, and behaviour signals — deterministic.
          </div>
        </Card>
      </div>
    </section>
  );
}
