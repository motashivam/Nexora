export type ConversationalEmotion =
  | 'default'
  | 'planning'
  | 'emergency'
  | 'concern'
  | 'celebration'
  | 'market-loss'
  | 'market-gain';

export interface EmotionProfile {
  rate: number;      // speech rate modifier (0.5 to 2.0)
  pitch: number;     // speech pitch modifier (0.5 to 2.0)
  volume: number;    // volume (0.0 to 1.0)
  pauseDelayMs: number; // pause after sentence segments
}

export class EmotionEngine {
  /**
   * Identifies the primary conversational mood from text triggers.
   */
  classify(text: string): ConversationalEmotion {
    const lower = text.toLowerCase();
    
    if (lower.includes('emergency') || lower.includes('alert') || lower.includes('accident') || lower.includes('urgent')) {
      return 'emergency';
    }
    if (lower.includes('loss') || lower.includes('drop') || lower.includes('fall') || lower.includes('down') || lower.includes('debt')) {
      return 'market-loss';
    }
    if (lower.includes('gain') || lower.includes('up') || lower.includes('profit') || lower.includes('earned') || lower.includes('congrats')) {
      return 'market-gain';
    }
    if (lower.includes('tax') || lower.includes('planning') || lower.includes('retirement') || lower.includes('estate')) {
      return 'planning';
    }
    if (lower.includes('worry') || lower.includes('concern') || lower.includes('risk') || lower.includes('apologize')) {
      return 'concern';
    }
    if (lower.includes('celebrate') || lower.includes('awesome') || lower.includes('success') || lower.includes('great')) {
      return 'celebration';
    }
    return 'default';
  }

  /**
   * Maps an identified emotion into voice modulation coefficients.
   */
  getProfile(emotion: ConversationalEmotion): EmotionProfile {
    switch (emotion) {
      case 'emergency':
        return { rate: 1.05, pitch: 1.02, volume: 1.0, pauseDelayMs: 60 };
      case 'market-loss':
      case 'concern':
        return { rate: 0.88, pitch: 0.95, volume: 0.85, pauseDelayMs: 150 };
      case 'market-gain':
      case 'celebration':
        return { rate: 1.0, pitch: 1.08, volume: 1.0, pauseDelayMs: 80 };
      case 'planning':
        return { rate: 0.94, pitch: 1.0, volume: 0.95, pauseDelayMs: 120 };
      case 'default':
      default:
        return { rate: 0.92, pitch: 1.02, volume: 0.95, pauseDelayMs: 100 };
    }
  }
}

export const emotionEngine = new EmotionEngine();
