export interface MemoryItem {
  key: string;
  value: string;
}

export class MemorySummarizer {
  private memoryMap: Map<string, string> = new Map();

  setPreference(key: string, value: string) {
    this.memoryMap.set(key, value);
  }

  getPreference(key: string): string | undefined {
    return this.memoryMap.get(key);
  }

  /**
   * Automatically summarizes older conversation logs.
   */
  summarizeHistory(history: Array<{ role: string; text: string }>): string {
    if (history.length === 0) return '';
    
    // Simplistic summary logic to keep prompt contexts tight
    const topics = history
      .filter((h) => h.role === 'user')
      .map((h) => h.text.slice(0, 30))
      .join(', ');
      
    return `Client recently discussed: [${topics}]`;
  }
}

export const memorySummarizer = new MemorySummarizer();
