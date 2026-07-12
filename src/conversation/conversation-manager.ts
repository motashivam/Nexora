import { responseStreamer } from './response-streamer';
import { latencyController } from './latency-controller';
import { memorySummarizer } from './memory-summarizer';
import { interruptionManager } from './interruption-manager';
import { thinkingEngine } from './thinking-engine';
import { useAvatarStore } from '@/store/avatar-store';

export class ConversationManager {
  /**
   * Processes user advisory inputs and streams responses.
   *
   * @param prompt Text query or transcribed speech.
   * @param customerId Client ID parameter.
   * @param language Active locale (en-IN / hi-IN).
   * @param history Chat history arrays.
   */
  async processUserMessage(
    prompt: string,
    customerId: string,
    language: string,
    history: Array<{ role: string; text: string }>
  ) {
    const trimmed = prompt.trim();
    if (!trimmed) return;

    // 1. Interruption check — stop synthesis immediately if user interrupts
    interruptionManager.interrupt();

    // 2. Start performance latency audits
    latencyController.clear();
    latencyController.startStep('total-roundtrip');
    latencyController.startStep('memory-summarize');

    // Summarize history context
    const summary = memorySummarizer.summarizeHistory(history);
    latencyController.endStep('memory-summarize');

    // 3. Trigger Thinking animations
    thinkingEngine.startThinking(language);

    latencyController.startStep('bedrock-inference');
    try {
      // Direct call to Next.js API /api/advisory
      const response = await fetch('/api/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          customerId,
          language,
          history: history.slice(-6), // context window
        }),
      });

      const payload = await response.json() as {
        answer?: string;
        error?: string;
        provider?: string;
        latencyMs?: number;
      };

      latencyController.endStep('bedrock-inference');
      thinkingEngine.stopThinking();

      if (!response.ok) {
        throw new Error(payload.error ?? 'Connection failed.');
      }

      const answer = payload.answer ?? '';

      // 4. Stream response and split into spoken sentence segments
      latencyController.startStep('speech-stream');
      await responseStreamer.streamResponse(
        answer,
        language,
        payload.provider,
        payload.latencyMs
      );
      latencyController.endStep('speech-stream');
      latencyController.endStep('total-roundtrip');

    } catch (err) {
      thinkingEngine.stopThinking();
      console.error('[ConversationManager] Failed turn processing:', err);
      useAvatarStore.getState().setAvatarState('idle');
      useAvatarStore.getState().setError(
        err instanceof Error ? err.message : 'Advisory service currently offline.'
      );
    }
  }
}

export const conversationManager = new ConversationManager();
