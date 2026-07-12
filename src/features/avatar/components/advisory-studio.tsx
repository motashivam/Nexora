'use client';

import { Mic, MicOff, SendHorizonal, Square, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { Textarea } from '@/components/ui/textarea';
import { AvatarCanvas } from '@/features/avatar3d/AvatarCanvas';
import { ChatStream } from '@/features/avatar/components/chat-stream';
import { useAdvisoryChat } from '@/features/avatar/hooks/use-advisory-chat';
import { composerPlaceholderFor, suggestionPromptsFor } from '@/features/avatar/personality';
import { VOICE_LANGUAGES } from '@/features/avatar/services/voice';
import { cn } from '@/lib/utils';

const stateLabels: Record<string, string> = {
  idle: 'Online',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
};

/** Module 2 — the avatar surface: orb on the left, dialogue on the right. */
export function AdvisoryStudio({
  customerId,
  customerFirstName,
}: {
  customerId: string;
  customerFirstName: string;
}) {
  const {
    avatarState,
    muted,
    error,
    language,
    rmSuggested,
    speechSupported,
    sendMessage,
    startListening,
    stopListening,
    stopSpeaking,
    changeLanguage,
    toggleMute,
  } = useAdvisoryChat({ customerId, firstName: customerFirstName });

  const [draft, setDraft] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const listening = avatarState === 'listening';
  const busy = avatarState === 'thinking' || listening;

  const submit = () => {
    const text = draft.trim();
    if (!text || busy) return;
    setDraft('');
    void sendMessage(text);
  };

  return (
    <Card variant="luxury" padding="lg">
      <SectionHeader
        eyebrow="Module 2 · AI Wealth Avatar"
        title="Talk to Nexora"
        description="Voice or text — guidance shaped by your complete financial context, in a banker's calm register."
        action={
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="gold" withDot>
              {stateLabels[avatarState]}
            </Badge>
            <div
              role="group"
              aria-label="Conversation language"
              className="flex rounded-full border border-white/8 bg-white/4 p-1 backdrop-blur-xs shadow-xs"
            >
              {VOICE_LANGUAGES.map((option) => {
                const active = language === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    aria-pressed={active}
                    title={option.label}
                    onClick={() => changeLanguage(option.code)}
                    className={cn(
                      'rounded-full px-4 py-1.5 text-xs transition-all duration-300',
                      active ? 'bg-gold font-semibold text-black shadow-sm' : 'text-silver hover:text-white',
                    )}
                  >
                    {option.nativeLabel}
                  </button>
                );
              })}
            </div>
          </div>
        }
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] items-stretch">
        <div className="flex flex-col items-center justify-center">
          <AvatarCanvas avatarState={avatarState} />
          
          {/* Live Waveform Visualizer */}
          {busy || avatarState === 'speaking' ? (
            <div className="flex items-end justify-center gap-1 h-8 mt-5 mb-2 relative z-10">
              {[...Array(7)].map((_, i) => (
                <div key={i} className="waveform-bar w-1 h-5" />
              ))}
            </div>
          ) : (
            <div className="h-8 mt-5 mb-2" /> /* spacer */
          )}

          <p className="mt-3 text-xs leading-relaxed text-faint text-center max-w-xs relative z-10">
            {!mounted
              ? 'Loading...'
              : speechSupported
                ? listening
                  ? 'Listening — speak naturally, then pause when you are done.'
                  : 'Microphone ready — tap Start Voice and just talk.'
                : 'Voice input is unavailable in this browser — text works everywhere.'}
          </p>
        </div>

        <div className="flex flex-col h-full justify-between">
          <ChatStream />

          {error ? (
            <p role="alert" className="mt-3 text-sm text-danger font-medium">
              {error}
            </p>
          ) : null}

          {rmSuggested ? (
            <a
              href="#rm"
              className="mt-3 inline-flex items-center gap-2 text-sm text-gold transition-colors duration-300 hover:text-gold-bright hover:underline"
            >
              Nexora suggests a human review — meet your Relationship Manager ↓
            </a>
          ) : null}

          <div className="mt-6 grid grid-cols-2 gap-2">
            {suggestionPromptsFor(language).map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={busy}
                onClick={() => void sendMessage(prompt)}
                className="rounded-xl border border-white/8 bg-white/4 px-4 py-3 text-xs text-silver text-left transition-all duration-300 hover:border-gold/30 hover:bg-gold-tint hover:text-white disabled:pointer-events-none disabled:opacity-50 shadow-xs hover-lift"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="mt-6">
            <Textarea
              aria-label="Ask your wealth question"
              placeholder={composerPlaceholderFor(language)}
              rows={2}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="w-full rounded-xl border border-white/8 bg-white/4 px-4 py-3 text-sm text-foreground placeholder-placeholder outline-none focus:border-gold/40 focus:bg-white/5 transition-all duration-300 backdrop-blur-xs"
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  submit();
                }
              }}
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button onClick={submit} isLoading={avatarState === 'thinking'} disabled={busy}>
                <SendHorizonal className={avatarState === 'thinking' ? 'hidden' : undefined} />
                {avatarState === 'thinking' ? 'Advising…' : 'Send'}
              </Button>
              {listening ? (
                <Button variant="danger" onClick={stopListening}>
                  <MicOff />
                  Stop Listening
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  onClick={startListening}
                  disabled={!mounted || !speechSupported || avatarState === 'thinking'}
                >
                  <Mic />
                  Start Voice
                </Button>
              )}
              {avatarState === 'speaking' ? (
                <Button variant="ghost" onClick={stopSpeaking}>
                  <Square />
                  Stop
                </Button>
              ) : null}
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute Nexora voice' : 'Mute Nexora voice'}
                aria-pressed={muted}
              >
                {muted ? <VolumeX /> : <Volume2 />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
