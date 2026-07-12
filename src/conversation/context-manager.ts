import type { WealthContext } from '@/services/ai/types';

export class ContextManager {
  /**
   * Compiles advisory payloads into standard WealthContext formats.
   */
  buildContext(
    customerId: string,
    prompt: string,
    persona?: any
  ): WealthContext {
    return {
      customerId,
      prompt,
      timestamp: Date.now(),
      // Attach metadata safely
      metadata: {
        segment: persona?.segment ?? 'Retail',
        riskProfile: persona?.riskProfile ?? 'Moderate',
        isHni: persona?.isHni ?? false,
      },
    } as any;
  }
}

export const contextManager = new ContextManager();
