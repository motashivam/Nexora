'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';

import { fallbackMessageFor, greetingFor } from '@/features/avatar/personality';
import {
  isRecognitionSupported,
  isVoiceLanguage,
  loadVoices,
  pickVoice,
  RECOGNITION_ERROR_FALLBACK,
  RECOGNITION_ERROR_MESSAGES,
  startRecognition,
  type RecognitionSession,
  type VoiceLanguageCode,
} from '@/features/avatar/services/voice';
import { useAvatarStore } from '@/store/avatar-store';
import { conversationManager } from '@/conversation/conversation-manager';
import { interruptionManager } from '@/conversation/interruption-manager';

const LANGUAGE_STORAGE_KEY = 'nexora-language';

// Keep utterances alive — Chrome GC bug: utterances get collected mid-speech
const activeUtterances = new Set<SpeechSynthesisUtterance>();

// Cached voices — loaded once on mount, reused on every speak() call
let cachedVoices: SpeechSynthesisVoice[] = [];

// ─── Chrome speechSynthesis workarounds ─────────────────────────

/**
 * Chrome freezes speechSynthesis after ~15s of silence.
 * Calling resume() before every speak() unfreezes it.
 * Also required after cancel().
 */
function resumeSynth() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.resume();
  }
}

function cancelSpeech() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  activeUtterances.clear();
  // Resume after cancel — Chrome gets stuck otherwise
  setTimeout(resumeSynth, 50);
}

/**
 * Chrome requires that SpeechSynthesisUtterance.speak() is called
 * within a user-gesture call stack OR the audio context has been primed.
 *
 * This queues a SILENT utterance immediately during the gesture (Send click /
 * Voice button click) so Chrome opens the audio context. After the async
 * API fetch, we call speakText() which queues the real utterance on top —
 * Chrome allows it because the context is already open.
 */
function primeAudioContext(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  activeUtterances.clear();
  const primer = new SpeechSynthesisUtterance('\u00A0'); // non-breaking space
  primer.volume = 0;
  primer.rate = 10; // finish instantly
  activeUtterances.add(primer);
  primer.onend = () => activeUtterances.delete(primer);
  primer.onerror = () => activeUtterances.delete(primer);
  window.speechSynthesis.speak(primer);
}

/**
 * Actually speaks the text. Called after the AI response arrives.
 * Must be called AFTER primeAudioContext() was called during the gesture.
 *
 * The 80ms delay is the key Chrome fix:
 *   - cancel() clears the primer
 *   - Chrome needs ~50ms to settle after cancel()
 *   - Then speak() succeeds even outside a gesture context
 */
function speakText(
  text: string,
  lang: VoiceLanguageCode,
  onStart: () => void,
  onEnd: () => void,
  onError: () => void,
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd();
    return;
  }

  // Cancel primer + any stale speech
  window.speechSynthesis.cancel();
  activeUtterances.clear();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.92;   // slightly slower than natural — sounds more human
  utterance.pitch = 1.05;  // slightly warmer
  utterance.volume = 1.0;

  // Apply cached voice (already loaded on mount)
  const voice = cachedVoices.length > 0 ? pickVoice(cachedVoices, lang) : null;
  if (voice) utterance.voice = voice;

  utterance.onstart = () => {
    onStart();
  };
  utterance.onend = () => {
    activeUtterances.delete(utterance);
    onEnd();
  };
  utterance.onerror = (ev) => {
    // 'interrupted' is expected when cancel() is called — not a real error
    if (ev.error !== 'interrupted' && ev.error !== 'canceled') {
      console.warn('[TTS] speech error:', ev.error);
    }
    activeUtterances.delete(utterance);
    onError();
  };

  activeUtterances.add(utterance);

  // KEY Chrome fix: give it 80ms after cancel() before speaking
  setTimeout(() => {
    resumeSynth();
    window.speechSynthesis.speak(utterance);
  }, 80);
}

// ─── Hook ───────────────────────────────────────────────────────

/**
 * Drives the avatar store through a full advisory turn:
 * idle → (listening) → thinking → speaking → idle.
 *
 * Owns the language (persisted to localStorage), the recognition session,
 * and language-matched speech synthesis.
 */
export function useAdvisoryChat({
  customerId,
  firstName,
}: {
  customerId: string;
  firstName: string;
}) {
  const avatarState = useAvatarStore((s) => s.avatarState);
  const muted = useAvatarStore((s) => s.muted);
  const error = useAvatarStore((s) => s.error);
  const language = useAvatarStore((s) => s.language);
  const setAvatarState = useAvatarStore((s) => s.setAvatarState);
  const addMessage = useAvatarStore((s) => s.addMessage);
  const setMuted = useAvatarStore((s) => s.setMuted);
  const setError = useAvatarStore((s) => s.setError);
  const setLanguage = useAvatarStore((s) => s.setLanguage);
  const setInterimTranscript = useAvatarStore((s) => s.setInterimTranscript);
  const resetForCustomer = useAvatarStore((s) => s.resetForCustomer);
  const replaceGreeting = useAvatarStore((s) => s.replaceGreeting);

  const rmSuggested = useAvatarStore((s) =>
    s.messages.some(
      (message) =>
        message.role === 'nexora' &&
        /relationship manager|रिलेशनशिप मैनेजर/i.test(message.text),
    ),
  );

  const recognitionRef = useRef<RecognitionSession | null>(null);
  const speechSupported = useMemo(() => isRecognitionSupported(), []);

  // Pre-load voices on mount so speak() never has to await
  useEffect(() => {
    loadVoices().then((voices) => {
      cachedVoices = voices;
    });
  }, []);

  // Chrome freezes speech after idle — keep it alive every 10s
  useEffect(() => {
    const id = setInterval(() => {
      if (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        !window.speechSynthesis.speaking
      ) {
        resumeSynth();
      }
    }, 10_000);
    return () => clearInterval(id);
  }, []);

  // New customer → cancel speech, seed fresh conversation
  useEffect(() => {
    cancelSpeech();
    resetForCustomer(customerId, greetingFor(firstName, useAvatarStore.getState().language));
  }, [customerId, firstName, resetForCustomer]);

  // Restore saved language after hydration
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved && isVoiceLanguage(saved)) setLanguage(saved);
    } catch {
      /* storage unavailable */
    }
  }, [setLanguage]);

  // Language changed → re-greet in new language
  useEffect(() => {
    replaceGreeting(greetingFor(firstName, language));
  }, [language, firstName, replaceGreeting]);

  // Cleanup on unmount
  useEffect(
    () => () => {
      recognitionRef.current?.stop();
      cancelSpeech();
    },
    [],
  );

  // Muted ref — used inside speakText closure without stale closure issue
  const mutedRef = useRef(muted);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      if (useAvatarStore.getState().avatarState === 'thinking') return;

      // Prime audio context during gesture
      if (!mutedRef.current) {
        primeAudioContext();
      }

      const askedIn = useAvatarStore.getState().language;
      const history = useAvatarStore
        .getState()
        .messages.slice(-12)
        .map((message) => ({ role: message.role, text: message.text }));

      setError(null);
      addMessage({ role: 'user', text: trimmed });

      // Run through our Conversational manager orchestrator
      await conversationManager.processUserMessage(trimmed, customerId, askedIn, history);
    },
    [addMessage, customerId, setError],
  );

  const startListening = useCallback(() => {
    // Interrupted speech instantly
    interruptionManager.interrupt();
    if (!mutedRef.current) primeAudioContext();

    if (!speechSupported) {
      setError('Speech recognition is not supported in this browser — text works everywhere.');
      return;
    }
    const current = useAvatarStore.getState().avatarState;
    if (current === 'listening' || current === 'thinking') return;

    setError(null);

    recognitionRef.current = startRecognition(useAvatarStore.getState().language, {
      onStart: () => setAvatarState('listening'),
      onInterim: (transcript) => setInterimTranscript(transcript),
      onFinal: (transcript) => {
        setInterimTranscript(null);
        void sendMessage(transcript);
      },
      onError: (code) => {
        if (code === 'aborted') return;
        setError(RECOGNITION_ERROR_MESSAGES[code] ?? RECOGNITION_ERROR_FALLBACK);
      },
      onEnd: () => {
        recognitionRef.current = null;
        setInterimTranscript(null);
        if (useAvatarStore.getState().avatarState === 'listening') setAvatarState('idle');
      },
    });
  }, [speechSupported, sendMessage, setAvatarState, setError, setInterimTranscript]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const stopSpeaking = useCallback(() => {
    interruptionManager.interrupt();
  }, []);

  const changeLanguage = useCallback(
    (code: VoiceLanguageCode) => {
      if (code === useAvatarStore.getState().language) return;
      recognitionRef.current?.stop();
      cancelSpeech();
      if (useAvatarStore.getState().avatarState === 'speaking') setAvatarState('idle');
      setLanguage(code);
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
      } catch {
        /* storage unavailable */
      }
    },
    [setAvatarState, setLanguage],
  );

  const toggleMute = useCallback(() => {
    const next = !muted;
    setMuted(next);
    if (next) {
      cancelSpeech();
      if (useAvatarStore.getState().avatarState === 'speaking') setAvatarState('idle');
    }
  }, [muted, setMuted, setAvatarState]);

  return {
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
  };
}
