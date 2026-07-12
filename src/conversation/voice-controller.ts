export interface SpeechOptions {
  rate: number;
  pitch: number;
  volume: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
}

export interface VoiceProvider {
  name: string;
  speak(text: string, lang: string, options: SpeechOptions): Promise<void>;
  cancel(): void;
}

// ─── Browser Fallback Provider ─────────────────────────────────────

class BrowserVoiceProvider implements VoiceProvider {
  name = 'BrowserSpeech';
  private activeUtterance: SpeechSynthesisUtterance | null = null;

  async speak(text: string, lang: string, options: SpeechOptions): Promise<void> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      options.onEnd?.();
      return;
    }

    window.speechSynthesis.cancel();

    this.activeUtterance = new SpeechSynthesisUtterance(text);
    this.activeUtterance.lang = lang;
    this.activeUtterance.rate = options.rate;
    this.activeUtterance.pitch = options.pitch;
    this.activeUtterance.volume = options.volume;

    this.activeUtterance.onstart = () => options.onStart?.();
    this.activeUtterance.onend = () => options.onEnd?.();
    this.activeUtterance.onerror = (ev) => {
      if (ev.error !== 'interrupted' && ev.error !== 'canceled') {
        options.onError?.(ev);
      } else {
        options.onEnd?.();
      }
    };

    setTimeout(() => {
      window.speechSynthesis.resume();
      if (this.activeUtterance) {
        window.speechSynthesis.speak(this.activeUtterance);
      }
    }, 50);
  }

  cancel(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    this.activeUtterance = null;
  }
}

// ─── Amazon Polly Neural Provider ──────────────────────────────────

class PollyVoiceProvider implements VoiceProvider {
  name = 'AmazonPolly';
  private activeAudio: HTMLAudioElement | null = null;

  async speak(text: string, lang: string, options: SpeechOptions): Promise<void> {
    try {
      // Direct a request to our TTS API route
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang, rate: options.rate, pitch: options.pitch }),
      });

      if (!response.ok) {
        throw new Error('Polly synthesis endpoint failed. Falling back.');
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      this.cancel();

      this.activeAudio = new Audio(audioUrl);
      this.activeAudio.playbackRate = options.rate;
      this.activeAudio.volume = options.volume;

      this.activeAudio.onplay = () => options.onStart?.();
      this.activeAudio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        options.onEnd?.();
      };
      this.activeAudio.onerror = (err) => {
        URL.revokeObjectURL(audioUrl);
        options.onError?.(err);
      };

      await this.activeAudio.play();
    } catch (err) {
      console.warn('[PollyVoiceProvider] failed, falling back to Browser Speech:', err);
      // Fallback
      const browserProvider = new BrowserVoiceProvider();
      await browserProvider.speak(text, lang, options);
    }
  }

  cancel(): void {
    if (this.activeAudio) {
      this.activeAudio.pause();
      this.activeAudio = null;
    }
  }
}

// ─── Factory & Controller ──────────────────────────────────────────

export class VoiceController {
  private activeProvider: VoiceProvider;

  constructor() {
    // Default to AmazonPolly Neural voice if environment supports it
    this.activeProvider = new PollyVoiceProvider();
  }

  setProvider(provider: VoiceProvider) {
    this.activeProvider = provider;
  }

  getProvider(): VoiceProvider {
    return this.activeProvider;
  }

  async speak(text: string, lang: string, options: SpeechOptions) {
    await this.activeProvider.speak(text, lang, options);
  }

  cancel() {
    this.activeProvider.cancel();
  }
}

export const voiceController = new VoiceController();
