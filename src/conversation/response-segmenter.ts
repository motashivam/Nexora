export class ResponseSegmenter {
  private buffer = '';

  /**
   * Pushes text chunks and yields complete sentence segments.
   */
  *feed(chunk: string): Generator<string> {
    this.buffer += chunk;

    // Matches sentence endings: . ? !
    // Avoids splitting abbreviations like "Rs." or decimals like "1.5"
    // Regex matches . ? ! followed by a space, newline, or end of string, excluding numbers on either side
    const sentenceEndRegex = /(?<!\bRs)(?<!\bMr)(?<!\bMs)(?<!\bDr)(?<!\d)[.?!](?=\s|$|\n)(?!\d)/g;
    
    let match;
    let lastIndex = 0;

    // Copy buffer for regex execution
    const currentText = this.buffer;

    while ((match = sentenceEndRegex.exec(currentText)) !== null) {
      const sentence = currentText.slice(lastIndex, match.index + 1).trim();
      if (sentence.length > 0) {
        yield sentence;
      }
      lastIndex = match.index + 1;
    }

    // Retain remainder in buffer
    this.buffer = currentText.slice(lastIndex);
  }

  /**
   * Flushes any remaining text in the segmenter buffer.
   */
  flush(): string | null {
    const remaining = this.buffer.trim();
    this.buffer = '';
    return remaining.length > 0 ? remaining : null;
  }
}
