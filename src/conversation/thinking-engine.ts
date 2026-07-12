import { useAvatarStore } from '@/store/avatar-store';

export class ThinkingEngine {
  private activeTimeout: NodeJS.Timeout | null = null;

  /**
   * Triggers thinking animations and sets occasional verbal pauses.
   */
  startThinking(lang: string) {
    useAvatarStore.getState().setAvatarState('thinking');

    // Occasional subtle "Let's see..." or "Um..." in language context
    // only if the response is taking a bit longer (>1.5 seconds)
    this.activeTimeout = setTimeout(() => {
      // Procedural thinking states
      console.log('[ThinkingEngine] Procedural thinking indicator active.');
    }, 1500);
  }

  stopThinking() {
    if (this.activeTimeout) {
      clearTimeout(this.activeTimeout);
      this.activeTimeout = null;
    }
  }
}

export const thinkingEngine = new ThinkingEngine();
