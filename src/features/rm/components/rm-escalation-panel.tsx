'use client';

import { CheckCircle2, Circle, FileText, PhoneCall, Sparkles } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { useAvatarStore } from '@/store/avatar-store';
import { cn } from '@/lib/utils';
import type { EscalationTrigger, RmProfile } from '@/types/rm';

/** Module 6 — the human in the loop: assigned RM, triggers, and the AI-prepared handoff. */
export function RmEscalationPanel({
  customerId,
  rm,
  triggers,
}: {
  customerId: string;
  rm: RmProfile;
  triggers: EscalationTrigger[];
}) {
  const [briefing, setBriefing] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [callRequested, setCallRequested] = useState(false);

  // Nexora surfaces the handoff hint when it recommended a human in conversation.
  const rmSuggested = useAvatarStore((s) =>
    s.messages.some(
      (message) => message.role === 'nexora' && /relationship manager|रिलेशनशिप मैनेजर/i.test(message.text),
    ),
  );

  const activeTriggers = triggers.filter((trigger) => trigger.active);

  const prepareBriefing = async () => {
    setLoading(true);
    setError(null);
    try {
      const { messages, language } = useAvatarStore.getState();
      const response = await fetch('/api/escalation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId,
          language,
          history: messages.map((message) => ({ role: message.role, text: message.text })),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? 'Unable to prepare the RM briefing.');
      setBriefing(payload.briefing);
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card variant="luxury" padding="lg">
      <SectionHeader
        eyebrow="Module 6 · Relationship Manager Escalation"
        title="A human, whenever it matters"
        description="For tax, estate, PMS, or simply a second opinion — Nexora hands over with full context, so you never repeat yourself."
        action={
          activeTriggers.length > 0 ? (
            <Badge tone="gold" withDot>
              {activeTriggers.length} escalation {activeTriggers.length === 1 ? 'trigger' : 'triggers'} active
            </Badge>
          ) : (
            <Badge tone="silver">On request</Badge>
          )
        }
      />

      {rmSuggested ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-gold">
          <Sparkles aria-hidden className="size-4" />
          Nexora recommended a human review during your conversation — your RM is ready below.
        </p>
      ) : null}

      <div className="mt-8 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Assigned RM + triggers */}
        <div>
          <div className="flex items-center gap-4">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gradient-to-br from-gold-deep via-gold to-gold-bright font-mono text-lg text-black font-semibold shadow-md">
              {rm.initials}
            </span>
            <div>
              <p className="text-base font-semibold text-foreground">{rm.name}</p>
              <p className="text-sm text-muted font-light">{rm.title}</p>
              <p className="mt-1.5 flex items-center gap-2 text-xs text-silver">
                <span aria-hidden="true" className="size-2 rounded-full bg-success glow-pulse" />
                {rm.sla}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {rm.specialties.map((specialty) => (
              <Badge key={specialty} tone="neutral">
                {specialty}
              </Badge>
            ))}
          </div>
          <p className="mt-3 text-xs text-faint font-light">Speaks {rm.languages.join(' · ')}</p>

          <ul className="mt-7 space-y-3.5">
            {triggers.map((trigger) => (
              <li key={trigger.key} className="flex gap-3">
                {trigger.active ? (
                  <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-gold glow-pulse" />
                ) : (
                  <Circle aria-hidden className="mt-0.5 size-4 shrink-0 text-faint/40" />
                )}
                <div className={cn('min-w-0 transition-opacity duration-300', !trigger.active && 'opacity-40')}>
                  <p className="text-sm font-medium text-foreground">{trigger.label}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted font-light">{trigger.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Handoff briefing */}
        <div className="rounded-2xl glass-elevated border-white/5 p-6 hover-glow relative overflow-hidden">
          <div className="absolute inset-0 bg-radial-gradient(circle at top right, rgba(230,176,74,0.03), transparent 60%) pointer-events-none" />
          <div className="flex items-center gap-2.5 relative z-10">
            <FileText aria-hidden className="size-4 text-gold glow-pulse" />
            <h4 className="text-sm font-semibold text-foreground">Handoff briefing</h4>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-muted font-light relative z-10">
            Nexora writes {rm.name.split(' ')[0]} a private-banker briefing — your financial snapshot, what you
            discussed, and the talking points — before the first call.
          </p>

          {loading ? (
            <div className="mt-5 space-y-2.5 relative z-10">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ) : briefing ? (
            <>
              <p className="mt-5 rounded-xl border border-white/5 bg-surface/50 p-4 text-xs leading-relaxed whitespace-pre-wrap text-foreground font-light max-h-[160px] overflow-y-auto relative z-10">
                {briefing}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3 relative z-10">
                <Badge tone="success" withDot>
                  Shared with {rm.name.split(' ')[0]}
                </Badge>
                <span className="text-[10px] text-faint font-light">{rm.sla} · context attached</span>
              </div>
            </>
          ) : null}

          {error ? (
            <p role="alert" className="mt-4 text-sm text-danger font-medium relative z-10">
              {error}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-3 relative z-10">
            <Button onClick={() => void prepareBriefing()} isLoading={loading} disabled={loading}>
              <FileText className={loading ? 'hidden' : undefined} />
              {briefing ? 'Refresh briefing' : 'Prepare handoff briefing'}
            </Button>
            {callRequested ? (
              <Badge tone="success" withDot>
                Call requested — {rm.name.split(' ')[0]} will reach out
              </Badge>
            ) : (
              <Button variant="secondary" disabled={!briefing} onClick={() => setCallRequested(true)}>
                <PhoneCall />
                Request a call
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
