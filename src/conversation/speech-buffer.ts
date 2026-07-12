export class SpeechBuffer {
  private cache: Map<string, Blob> = new Map();

  cacheAudio(text: string, blob: Blob) {
    this.cache.set(text, blob);
  }

  getCachedAudio(text: string): Blob | undefined {
    return this.cache.get(text);
  }

  clear() {
    this.cache.clear();
  }
}

export const speechBuffer = new SpeechBuffer();
