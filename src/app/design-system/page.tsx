import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mic,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

import { Logo } from '@/components/brand/logo';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Divider } from '@/components/ui/divider';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { ScoreRing } from '@/components/ui/score-ring';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Stat } from '@/components/ui/stat';
import { Textarea } from '@/components/ui/textarea';
import { chartTheme, palette } from '@/lib/design-tokens';
import {
  formatINR,
  formatINRCompact,
  formatScore,
  formatSignedPercent,
  formatYears,
} from '@/lib/format';
import { cn } from '@/lib/utils';

import { MotionShowcase } from './motion-showcase';

export const metadata: Metadata = {
  title: 'Design System · NEXORA WealthOS',
  description: 'Tokens, primitives, and motion vocabulary for the NEXORA digital private banker.',
};

function Swatch({ name, hex, className }: { name: string; hex: string; className?: string }) {
  return (
    <div className="w-36">
      <div
        className={cn('h-16 rounded-tile border border-white/10', className)}
        style={{ backgroundColor: hex }}
      />
      <p className="mt-2 text-xs text-silver">{name}</p>
      <p className="font-mono text-[11px] text-faint">{hex}</p>
    </div>
  );
}

function Section({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-6">
      <SectionHeader eyebrow={eyebrow} title={title} description={description} />
      {children}
    </section>
  );
}

const surfaceSwatches = [
  { name: 'Background', hex: palette.background },
  { name: 'Surface', hex: palette.surface },
  { name: 'Card', hex: palette.card },
  { name: 'Elevated', hex: palette.elevated },
];

const metalSwatches = [
  { name: 'Gold', hex: palette.gold },
  { name: 'Gold Deep', hex: palette.goldDeep },
  { name: 'Gold Bright', hex: palette.goldBright },
  { name: 'Silver', hex: palette.silver },
  { name: 'Platinum', hex: palette.platinum },
];

const textSwatches = [
  { name: 'Foreground', hex: palette.foreground },
  { name: 'Muted', hex: palette.muted },
  { name: 'Faint', hex: palette.faint },
];

const semanticSwatches = [
  { name: 'Success', hex: palette.success },
  { name: 'Warning', hex: palette.warning },
  { name: 'Danger', hex: palette.danger },
];

const formatExamples = [
  { raw: 4860000, note: 'net worth' },
  { raw: 12500000, note: 'target corpus' },
  { raw: 82450, note: 'monthly spend' },
  { raw: 999, note: 'subscription' },
  { raw: -235000, note: 'drawdown' },
];

export default function DesignSystemPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="grid-overlay border-b border-white/5">
        <div className="mx-auto max-w-6xl px-6 py-12 lg:px-10">
          <Link href="/" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'mb-8')}>
            <ArrowLeft />
            Back to Wealth Hub
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-8">
            <div>
              <SectionHeader
                as="h1"
                eyebrow="NEXORA WealthOS · Phase 1"
                title="Design System"
                description="Single source of visual truth — tokens, primitives, numeric language, and motion for every module that follows. Luxury, trust, sophistication, minimalism, precision."
              />
              <div className="mt-6 flex flex-wrap gap-2">
                {['Luxury', 'Trust', 'Sophistication', 'Minimalism', 'Precision'].map((principle) => (
                  <Badge key={principle} tone="silver">
                    {principle}
                  </Badge>
                ))}
              </div>
            </div>
            <Logo size="lg" withWordmark />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-20 px-6 py-16 lg:px-10">
        <Section
          eyebrow="01 · Color"
          title="Core tokens"
          description="Near-black surfaces, metallic accents, and a three-step text hierarchy. Semantic colors are always paired with an icon or signed value — never color alone."
        >
          <div className="space-y-8">
            <div className="flex flex-wrap gap-4">
              {surfaceSwatches.map((swatch) => (
                <Swatch key={swatch.name} {...swatch} />
              ))}
            </div>
            <div className="flex flex-wrap gap-4">
              {metalSwatches.map((swatch) => (
                <Swatch key={swatch.name} {...swatch} />
              ))}
            </div>
            <div className="flex flex-wrap gap-4">
              {textSwatches.map((swatch) => (
                <Swatch key={swatch.name} {...swatch} />
              ))}
              {semanticSwatches.map((swatch) => (
                <Swatch key={swatch.name} {...swatch} />
              ))}
            </div>
          </div>
        </Section>

        <Section
          eyebrow="02 · Data color"
          title="Chart color system"
          description="Validated on the card surface for lightness band, chroma floor, CVD adjacent separation, and ≥3:1 contrast. Series take slots strictly in order — never cycled, never re-painted when filters change."
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <Card padding="lg">
              <p className="text-xs uppercase tracking-[0.22em] text-faint">Categorical · fixed slot order</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {chartTheme.categorical.map((hex, index) => (
                  <div key={hex} className="w-24">
                    <div className="h-12 rounded-tile" style={{ backgroundColor: hex }} />
                    <p className="mt-2 font-mono text-[11px] text-faint">
                      {index + 1} · {hex}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-5 text-faint">
                Brand gold stays a UI accent; series gold is the deeper #BE8A28 so marks sit in the legible band.
              </p>
            </Card>

            <Card padding="lg">
              <p className="text-xs uppercase tracking-[0.22em] text-faint">Sequential · magnitude</p>
              <div className="mt-4 flex overflow-hidden rounded-tile">
                {chartTheme.sequentialGold.map((hex) => (
                  <div key={hex} className="h-12 flex-1" style={{ backgroundColor: hex }} />
                ))}
              </div>
              <p className="mt-6 text-xs uppercase tracking-[0.22em] text-faint">Status · reserved, icon + label</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone="success">
                  <CheckCircle2 />
                  On track
                </Badge>
                <Badge tone="warning">
                  <AlertTriangle />
                  Watch
                </Badge>
                <Badge tone="danger">
                  <ShieldAlert />
                  Action needed
                </Badge>
              </div>
              <p className="mt-6 text-xs uppercase tracking-[0.22em] text-faint">Diverging · polarity</p>
              <div className="mt-4 flex overflow-hidden rounded-tile">
                <div className="h-8 flex-1" style={{ backgroundColor: chartTheme.diverging.negative }} />
                <div className="h-8 flex-1" style={{ backgroundColor: chartTheme.diverging.midpoint }} />
                <div className="h-8 flex-1" style={{ backgroundColor: chartTheme.diverging.positive }} />
              </div>
            </Card>
          </div>
        </Section>

        <Section
          eyebrow="03 · Typography"
          title="Type and numerals"
          description="Inter carries every word; IBM Plex Mono carries every number. Money never wears a proportional face."
        >
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <Card padding="lg" className="space-y-6">
              {[
                { sample: 'Private banking for every customer', classes: 'text-5xl font-semibold' },
                { sample: 'Wealth, understood in one view', classes: 'text-3xl font-semibold' },
                { sample: 'Goal probability improved this quarter', classes: 'text-2xl font-semibold' },
                { sample: 'Section subtitle — calm and confident', classes: 'text-lg font-medium' },
                {
                  sample:
                    'Body copy stays quiet: guidance reads like a trusted banker speaking, never a terminal dumping data.',
                  classes: 'text-sm leading-7 text-muted',
                },
                { sample: 'WEALTH HUB · CUSTOMER 360', classes: 'text-xs uppercase tracking-[0.28em] text-gold-deep' },
              ].map((row) => (
                <div key={row.classes} className="flex flex-wrap items-baseline justify-between gap-4">
                  <p className={row.classes}>{row.sample}</p>
                  <code className="font-mono text-[11px] text-faint">{row.classes}</code>
                </div>
              ))}
            </Card>
            <Card variant="luxury" padding="lg">
              <p className="text-xs uppercase tracking-[0.22em] text-faint">IBM Plex Mono · numerals</p>
              <p className="gold-text mt-6 font-mono text-5xl font-medium">₹4,86,00,000</p>
              <div className="mt-8 space-y-3 font-mono text-sm text-muted">
                <div className="flex justify-between">
                  <span>Savings ratio</span>
                  <span className="text-foreground">31%</span>
                </div>
                <div className="flex justify-between">
                  <span>Liquidity score</span>
                  <span className="text-foreground">{formatScore(7.9)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Horizon</span>
                  <span className="text-foreground">{formatYears(9.5)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Quarter delta</span>
                  <span className="text-success">{formatSignedPercent(8.4)}</span>
                </div>
              </div>
            </Card>
          </div>
        </Section>

        <Section
          eyebrow="04 · Numeric language"
          title="Indian numbering everywhere"
          description="src/lib/format.ts — full grouping for statements, compact lakh/crore for tiles and axes."
        >
          <Card padding="none" className="overflow-x-auto">
            <table className="w-full min-w-105 text-left text-sm">
              <thead>
                <tr className="border-b border-divider text-xs uppercase tracking-[0.18em] text-faint">
                  <th className="px-6 py-4 font-medium">Context</th>
                  <th className="px-6 py-4 font-medium">formatINR</th>
                  <th className="px-6 py-4 font-medium">formatINRCompact</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {formatExamples.map((example) => (
                  <tr key={example.raw} className="border-b border-divider last:border-0">
                    <td className="px-6 py-4 font-sans text-muted">{example.note}</td>
                    <td className="px-6 py-4 text-foreground">{formatINR(example.raw)}</td>
                    <td className="px-6 py-4 text-gold">{formatINRCompact(example.raw)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </Section>

        <Section
          eyebrow="05 · Actions"
          title="Buttons"
          description="One gold action per view; everything else recedes. Focus rings are gold, loading states announce themselves."
        >
          <Card padding="lg" className="space-y-8">
            <div className="flex flex-wrap items-center gap-4">
              <Button>
                Ask Nexora
                <ArrowRight />
              </Button>
              <Button variant="secondary">
                <Mic />
                Start Voice
              </Button>
              <Button variant="outline">Explore Goals</Button>
              <Button variant="ghost">Dismiss</Button>
              <Button variant="danger">Escalate to RM</Button>
            </div>
            <Divider />
            <div className="flex flex-wrap items-center gap-4">
              <Button size="sm" variant="secondary">
                Small
              </Button>
              <Button size="md" variant="secondary">
                Medium
              </Button>
              <Button size="lg" variant="secondary">
                Large
              </Button>
              <Button size="icon" variant="outline" aria-label="Open advisory">
                <ArrowRight />
              </Button>
              <Button isLoading>Advising</Button>
              <Button variant="secondary" disabled>
                Disabled
              </Button>
            </div>
          </Card>
        </Section>

        <Section
          eyebrow="06 · Signals"
          title="Badges"
          description="Identity chips and reserved status chips. Status never appears without its icon."
        >
          <Card padding="lg">
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="gold">
                <Sparkles />
                AI Advisory
              </Badge>
              <Badge tone="silver">Wealth Hub</Badge>
              <Badge tone="neutral">Module 04</Badge>
              <Badge tone="outline">HNI</Badge>
              <Badge tone="success" withDot>
                On Track
              </Badge>
              <Badge tone="warning">
                <AlertTriangle />
                Watch
              </Badge>
              <Badge tone="danger">
                <ShieldAlert />
                Action Needed
              </Badge>
            </div>
          </Card>
        </Section>

        <Section
          eyebrow="07 · Surfaces"
          title="Cards"
          description="Four surfaces: default glass, luxury with gold ambience, tile for nested detail, ghost for quiet grouping."
        >
          <div className="grid gap-6 md:grid-cols-2">
            {(
              [
                ['default', 'Primary content surface — glass gradient over the void.'],
                ['luxury', 'Featured module surface — a whisper of gold in the corner.'],
                ['tile', 'Nested rows and list items inside larger cards.'],
                ['ghost', 'Structural grouping without visual weight.'],
              ] as const
            ).map(([variant, copy]) => (
              <Card key={variant} variant={variant} padding="lg">
                <p className="font-mono text-xs text-gold-deep">variant=&quot;{variant}&quot;</p>
                <p className="mt-3 text-sm leading-7 text-muted">{copy}</p>
              </Card>
            ))}
          </div>
        </Section>

        <Section
          eyebrow="08 · Figures"
          title="Stat tiles"
          description="Label · mono value · signed delta versus a named period. Color follows direction × whether that direction is good — a falling debt ratio reads green."
        >
          <Card padding="lg">
            <div className="grid gap-10 sm:grid-cols-2 xl:grid-cols-4">
              <Stat
                label="Net Worth"
                value={formatINRCompact(4860000)}
                delta={{ label: '+8.4% vs last quarter', direction: 'up', sentiment: 'positive' }}
              />
              <Stat
                label="Debt Ratio"
                value="18%"
                delta={{ label: '−2.1% vs last quarter', direction: 'down', sentiment: 'positive' }}
                hint="Falling is healthy"
              />
              <Stat
                label="Dining Spend"
                value={formatINR(18400)}
                delta={{ label: '+18% QoQ', direction: 'up', sentiment: 'negative' }}
              />
              <Stat
                label="Emergency Runway"
                value="8.2 mo"
                delta={{ label: 'Stable vs last quarter', direction: 'flat', sentiment: 'neutral' }}
              />
            </div>
            <Divider className="my-8" />
            <Stat
              size="lg"
              label="Investable Surplus"
              value={formatINRCompact(5200000)}
              delta={{ label: '+12.6% vs last year', direction: 'up', sentiment: 'positive' }}
              hint="Hero figure — exactly one per view"
            />
          </Card>
        </Section>

        <Section
          eyebrow="09 · Meters"
          title="Progress and score rings"
          description="Tracks are a faint step of their own hue, never gray — state reads across the whole bar. Rings animate once, respecting reduced-motion."
        >
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <Card padding="lg" className="space-y-7">
              <Progress label="House goal funding" valueText="₹34.6L of ₹48L" value={72} />
              <Progress label="Emergency fund" valueText="88%" value={88} tone="success" />
              <Progress label="Discretionary budget used" valueText="64%" value={64} tone="warning" />
              <Progress label="Credit utilisation" valueText="86%" value={86} tone="danger" />
              <Progress label="Quiet variant" valueText="45%" value={45} tone="silver" size="sm" />
            </Card>
            <Card padding="lg" className="flex flex-wrap items-center justify-around gap-6">
              <ScoreRing value={742} max={900} displayValue="742" label="Financial Health" />
              <ScoreRing value={82} max={100} displayValue="8.2" label="Liquidity" tone="success" size={140} />
              <ScoreRing value={38} max={100} displayValue="38%" label="Investment Readiness" tone="danger" size={140} />
            </Card>
          </div>
        </Section>

        <Section
          eyebrow="10 · Inputs"
          title="Form fields"
          description="Hints and errors are wired to the field for screen readers; error styling never relies on color alone — the message is the signal."
        >
          <Card padding="lg">
            <div className="grid gap-8 md:grid-cols-2">
              <Input
                label="Monthly investment"
                placeholder="₹20,000"
                inputMode="numeric"
                hint="We suggest 20–30% of monthly surplus."
              />
              <Input label="PAN" placeholder="ABCDE1234F" defaultValue="ABC123" error="Enter a valid 10-character PAN." />
              <div className="md:col-span-2">
                <Textarea
                  label="Ask your wealth question"
                  placeholder="Can I buy a house in 10 years?"
                  hint="Nexora answers using your full financial context."
                />
              </div>
            </div>
          </Card>
        </Section>

        <Section
          eyebrow="11 · Loading"
          title="Skeletons"
          description="Content shimmers into place; layout never jumps."
        >
          <Card padding="lg">
            <div className="flex items-center gap-6">
              <Skeleton className="size-24 rounded-full" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-3 w-64 max-w-full" />
              </div>
            </div>
          </Card>
        </Section>

        <Section
          eyebrow="12 · Structure"
          title="Section headers and dividers"
          description="Every module opens the same way: gold eyebrow, confident title, quiet description, optional action."
        >
          <Card variant="ghost" padding="lg" className="space-y-8">
            <SectionHeader
              eyebrow="Module 4 · Spending Intelligence"
              title="Where your money went"
              description="Recurring charges, discretionary drift, and the two changes that matter this month."
              action={
                <Button variant="outline" size="sm">
                  View all
                </Button>
              }
            />
            <Divider label="Today" />
            <SectionHeader as="h3" eyebrow="Escalation" title="Talk to your Relationship Manager" />
          </Card>
        </Section>

        <Section
          eyebrow="13 · Motion"
          title="Movement vocabulary"
          description="Calm and weighted: content rises and settles, nothing bounces or flashes. Reduced-motion preferences collapse every animation."
        >
          <Card padding="lg">
            <MotionShowcase />
          </Card>
        </Section>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-divider pt-8 pb-4">
          <p className="text-xs text-faint">NEXORA WealthOS · Design System · IDBI Innovate 2026</p>
          <Badge tone="gold" withDot>
            Phase 1 Complete
          </Badge>
        </footer>
      </div>
    </main>
  );
}
