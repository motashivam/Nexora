/**
 * Web Speech wrapper — recognition sessions and synthesis voice picking.
 * All browser-API quirks live here so hooks stay declarative.
 */

export type VoiceLanguageCode = 'en-IN' | 'hi-IN';

export interface VoiceLanguage {
  code: VoiceLanguageCode;
  label: string;
  nativeLabel: string;
}

export const VOICE_LANGUAGES: VoiceLanguage[] = [
  { code: 'en-IN', label: 'English (India)', nativeLabel: 'English' },
  { code: 'hi-IN', label: 'Hindi (India)', nativeLabel: 'हिन्दी' },
];

export const DEFAULT_LANGUAGE: VoiceLanguageCode = 'en-IN';

export function isVoiceLanguage(value: string): value is VoiceLanguageCode {
  return VOICE_LANGUAGES.some((language) => language.code === value);
}

/* ─── Synthesis: voice loading & selection ─────────────────── */

/** Name fragments to prefer, best first (Edge neural voices, then Google). */
const PREFERRED_VOICE_HINTS: Record<VoiceLanguageCode, string[]> = {
  'en-IN': ['neerja', 'prabhat', 'heera', 'ravi', 'google'],
  'hi-IN': ['swara', 'madhur', 'हिन्दी', 'hindi', 'google'],
};

/** getVoices() is empty until voiceschanged in some browsers — await it. */
export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve([]);
      return;
    }
    const synth = window.speechSynthesis;
    const existing = synth.getVoices();
    if (existing.length > 0) {
      resolve(existing);
      return;
    }
    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        resolve(synth.getVoices());
      }
    };
    synth.addEventListener('voiceschanged', finish, { once: true });
    setTimeout(finish, 1500);
  });
}

export function pickVoice(
  voices: SpeechSynthesisVoice[],
  code: VoiceLanguageCode,
): SpeechSynthesisVoice | null {
  const normalize = (lang: string) => lang.replace('_', '-').toLowerCase();
  const target = code.toLowerCase();
  const prefix = target.slice(0, 2);

  const inLanguage = voices.filter((voice) => normalize(voice.lang) === target);
  for (const hint of PREFERRED_VOICE_HINTS[code]) {
    const hit = inLanguage.find((voice) => voice.name.toLowerCase().includes(hint));
    if (hit) return hit;
  }
  if (inLanguage[0]) return inLanguage[0];
  return voices.find((voice) => normalize(voice.lang).startsWith(prefix)) ?? null;
}

/* ─── Recognition ──────────────────────────────────────────── */

interface RecognitionResultLike {
  isFinal: boolean;
  0?: { transcript: string };
}

interface RecognitionEventLike {
  results: ArrayLike<RecognitionResultLike>;
}

interface RecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: null | (() => void);
  onresult: null | ((event: RecognitionEventLike) => void);
  onerror: null | ((event: RecognitionErrorEventLike) => void);
  onend: null | (() => void);
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export interface RecognitionHandlers {
  onStart: () => void;
  onInterim: (transcript: string) => void;
  onFinal: (transcript: string) => void;
  onError: (code: string) => void;
  onEnd: () => void;
}

export interface RecognitionSession {
  stop: () => void;
}

/**
 * Single-utterance session with live interim results. If the session ends
 * with only an interim heard (user tapped Stop mid-sentence), the interim
 * is promoted to final so nothing said is lost.
 */
export function startRecognition(lang: string, handlers: RecognitionHandlers): RecognitionSession | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = lang;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  let finalSent = false;
  let lastInterim = '';

  recognition.onstart = handlers.onStart;
  recognition.onresult = (event) => {
    let interim = '';
    let final = '';
    for (let i = 0; i < event.results.length; i += 1) {
      const result = event.results[i];
      const transcript = result[0]?.transcript ?? '';
      if (result.isFinal) final += transcript;
      else interim += transcript;
    }
    if (final.trim()) {
      finalSent = true;
      handlers.onFinal(final.trim());
    } else {
      lastInterim = interim;
      handlers.onInterim(interim);
    }
  };
  recognition.onerror = (event) => handlers.onError(event.error ?? 'unknown');
  recognition.onend = () => {
    if (!finalSent && lastInterim.trim()) {
      finalSent = true;
      handlers.onFinal(lastInterim.trim());
    }
    handlers.onEnd();
  };

  try {
    recognition.start();
  } catch {
    handlers.onError('start-failed');
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        /* already stopped */
      }
    },
  };
}

export const RECOGNITION_ERROR_MESSAGES: Record<string, string> = {
  'not-allowed': 'Microphone access is blocked — allow it in your browser settings and try again.',
  'service-not-allowed': 'Microphone access is blocked — allow it in your browser settings and try again.',
  'no-speech': "Didn't catch anything — try again, a little closer to the microphone.",
  'audio-capture': 'No microphone was found on this device.',
  network: 'The speech service is unreachable — check your connection.',
  'start-failed': 'Could not start the microphone — it may be in use by another app.',
};

export const RECOGNITION_ERROR_FALLBACK = 'Voice capture failed — please try again or type your question.';
