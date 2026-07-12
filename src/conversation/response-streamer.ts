import { ResponseSegmenter } from './response-segmenter';
import { naturalLanguageRewriter } from './natural-language-rewriter';
import { responseValidator } from './response-validator';
import { speechPlanner } from './speech-planner';
import { typingStateController } from './typing-state';

export class ResponseStreamer {
  /**
   * Process and stream the AI answer chunks through the pipeline.
   */
  async streamResponse(
    fullText: string,
    lang: string,
    provider?: string,
    latencyMs?: number
  ) {
    const segmenter = new ResponseSegmenter();
    typingStateController.reset();

    // Since the API returns the full text synchronously, we simulate streaming
    // by breaking it into chunks to trigger immediate first-sentence speech (<700ms)
    const words = fullText.split(' ');
    let currentSentence = '';

    for (let i = 0; i < words.length; i++) {
      const word = words[i] + ' ';
      currentSentence += word;

      // Type each word into the transcript immediately
      typingStateController.streamText(word, provider, latencyMs);

      // Check if we hit a sentence boundary segment
      for (const segment of segmenter.feed(word)) {
        // Rewrite segment to sound warm and conversational
        const spokenRewrite = naturalLanguageRewriter.rewrite(segment);
        // Run compliance checks
        const validation = responseValidator.validate(spokenRewrite);

        if (validation.isValid) {
          // Play the sentence segment immediately without waiting for the rest
          speechPlanner.queueSegment(validation.sanitizedText, lang);
        }
      }

      // Small delay to simulate network stream buffer
      await new Promise((resolve) => setTimeout(resolve, 30));
    }

    // Flush segmenter remainder
    const remaining = segmenter.flush();
    if (remaining) {
      const spokenRewrite = naturalLanguageRewriter.rewrite(remaining);
      const validation = responseValidator.validate(spokenRewrite);
      if (validation.isValid) {
        speechPlanner.queueSegment(validation.sanitizedText, lang);
      }
    }
  }
}

export const responseStreamer = new ResponseStreamer();
