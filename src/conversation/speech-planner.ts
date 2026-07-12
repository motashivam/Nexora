import { voiceController } from './voice-controller';
import { emotionEngine } from './emotion-engine';
import { useAvatarStore } from '@/store/avatar-store';

export interface SpeechSegment {
  id: string;
  text: string;
  lang: string;
  isPlayed: boolean;
}

export class SpeechPlanner {
  private queue: SpeechSegment[] = [];
  private isPlaying = false;
  private currentSegmentId: string | null = null;

  /**
   * Adds a sentence segment to the execution plan queue.
   */
  queueSegment(text: string, lang: string) {
    const id = `seg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.queue.push({ id, text, lang, isPlayed: false });
    this.processQueue();
  }

  cancelAll() {
    this.queue = [];
    this.isPlaying = false;
    this.currentSegmentId = null;
    voiceController.cancel();
    useAvatarStore.getState().setAvatarState('idle');
  }

  private async processQueue() {
    if (this.isPlaying) return;

    const nextSeg = this.queue.find((seg) => !seg.isPlayed);
    if (!nextSeg) {
      // Done speaking all segments
      this.isPlaying = false;
      useAvatarStore.getState().setAvatarState('idle');
      return;
    }

    const isMuted = useAvatarStore.getState().muted;
    if (isMuted) {
      // Skip audio playback when muted
      nextSeg.isPlayed = true;
      this.processQueue();
      return;
    }

    this.isPlaying = true;
    nextSeg.isPlayed = true;
    this.currentSegmentId = nextSeg.id;

    // Resolve active emotion variables
    const emotion = emotionEngine.classify(nextSeg.text);
    const voiceProfile = emotionEngine.getProfile(emotion);

    // Speak
    try {
      useAvatarStore.getState().setAvatarState('speaking');

      await voiceController.speak(nextSeg.text, nextSeg.lang, {
        rate: voiceProfile.rate,
        pitch: voiceProfile.pitch,
        volume: voiceProfile.volume,
        onStart: () => {
          // Sync 3D animations
        },
        onEnd: () => {
          this.isPlaying = false;
          this.currentSegmentId = null;
          // Trigger next sentence with natural pause duration
          setTimeout(() => this.processQueue(), voiceProfile.pauseDelayMs);
        },
        onError: (err) => {
          console.warn('[SpeechPlanner] TTS execution warning (Browser speech synthesis blocked by autoplay policy or pending user interaction):', err);
          this.isPlaying = false;
          this.currentSegmentId = null;
          this.processQueue();
        },
      });
    } catch (err) {
      console.warn('[SpeechPlanner] unexpected speaking warning:', err);
      this.isPlaying = false;
      this.currentSegmentId = null;
      this.processQueue();
    }
  }
}

export const speechPlanner = new SpeechPlanner();
