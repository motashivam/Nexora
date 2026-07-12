'use client';

import { motion } from 'framer-motion';
import { Mic } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';

import { useAvatarStore } from '@/store/avatar-store';
import { cn } from '@/lib/utils';

function TypingIndicator() {
  return (
    <div className="max-w-[85%] rounded-2xl glass-gold border-gold/15 px-5 py-4 shadow-sm mr-auto">
      <span className="sr-only">Nexora is thinking</span>
      <div aria-hidden className="flex items-center gap-1.5 py-1">
        {[0, 0.2, 0.4].map((delay) => (
          <motion.span
            key={delay}
            className="size-1.5 rounded-full bg-gold"
            animate={{ opacity: [0.25, 1, 0.25] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut', delay }}
          />
        ))}
      </div>
    </div>
  );
}

/** Transcript between the customer and Nexora, auto-following the tail. */
export function ChatStream() {
  const messages = useAvatarStore((s) => s.messages);
  const avatarState = useAvatarStore((s) => s.avatarState);
  const interimTranscript = useAvatarStore((s) => s.interimTranscript);
  const containerRef = useRef<HTMLDivElement>(null);

  const timeFormat = useMemo(
    () => new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' }),
    [],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages.length, avatarState, interimTranscript]);

  return (
    <div
      ref={containerRef}
      role="log"
      aria-label="Conversation with Nexora"
      className="max-h-[420px] min-h-[280px] space-y-4 overflow-y-auto pr-2"
    >
      {messages.map((message) => {
        const isNexora = message.role === 'nexora';
        return (
          <div
            key={message.id}
            className={cn(
              'max-w-[85%] rounded-2xl px-5 py-4 transition-all duration-300',
              isNexora 
                ? 'glass-gold mr-auto border-gold/15 hover:border-gold/30 shadow-sm' 
                : 'glass ml-auto border-white/8 hover:border-white/15 shadow-xs'
            )}
          >
            <div className="mb-2 flex items-center gap-2 flex-wrap">
              {isNexora ? <span aria-hidden className="size-1.5 rounded-full bg-gold glow-pulse" /> : null}
              <span
                className={cn(
                  'text-[9px] uppercase tracking-[0.24em] font-medium',
                  isNexora ? 'text-gold' : 'text-faint',
                )}
              >
                {isNexora ? 'Nexora' : 'You'}
              </span>
              
              {isNexora && message.provider && (
                <span className="inline-flex items-center rounded border border-white/5 bg-white/4 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wider text-muted/90">
                  {message.provider} {message.latencyMs ? `· ${message.latencyMs}ms` : ''}
                </span>
              )}
              
              <span className="ml-auto pl-4 font-mono text-[9px] text-faint">
                {timeFormat.format(message.at)}
              </span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground font-light">{message.text}</p>
          </div>
        );
      })}
      {interimTranscript ? (
        <div className="ml-auto max-w-[85%] rounded-2xl glass border-white/8 px-5 py-4 shadow-xs">
          <div className="mb-2 flex items-center gap-2">
            <Mic aria-hidden className="size-3 text-gold glow-pulse" />
            <span className="text-[9px] uppercase tracking-[0.24em] text-faint font-medium">Hearing…</span>
          </div>
          <p className="whitespace-pre-wrap text-sm italic leading-relaxed text-silver font-light">{interimTranscript}</p>
        </div>
      ) : null}
      {avatarState === 'thinking' ? <TypingIndicator /> : null}
    </div>
  );
}
