export class NaturalLanguageRewriter {
  /**
   * Rewrites formal financial paragraphs to spoken advisor phrases.
   */
  rewrite(text: string): string {
    let spoken = text;

    // Apply spoken contractions
    spoken = spoken.replace(/\bdo not\b/gi, "don't");
    spoken = spoken.replace(/\bdoes not\b/gi, "doesn't");
    spoken = spoken.replace(/\bcannot\b/gi, "can't");
    spoken = spoken.replace(/\bwill not\b/gi, "won't");
    spoken = spoken.replace(/\bshould not\b/gi, "shouldn't");
    spoken = spoken.replace(/\bwould not\b/gi, "wouldn't");
    spoken = spoken.replace(/\bI am\b/gi, "I'm");
    spoken = spoken.replace(/\byou are\b/gi, "you're");
    spoken = spoken.replace(/\bwe are\b/gi, "we're");
    spoken = spoken.replace(/\bit is\b/gi, "it's");
    spoken = spoken.replace(/\bthere is\b/gi, "there's");

    // Clean up robotic AI transition openings
    spoken = spoken.replace(/^As an AI advisor, /i, "Looking at the numbers, ");
    spoken = spoken.replace(/^Based on the provided information, /i, "I've reviewed the profile, and ");
    spoken = spoken.replace(/^Based on your financial parameters, /i, "Looking at your financial setup, ");
    spoken = spoken.replace(/^I apologize for the inconvenience\b/i, "I understand");
    spoken = spoken.replace(/\bI am unable to assist with that\b/gi, "I can't answer that directly");

    // Remove markdown symbols that cause speech synth artifacts
    spoken = spoken.replace(/[*_#`~[\]()]/g, "");

    // Clean up lists (convert "1. Buy gold. 2. Buy bonds" to spoken flows)
    spoken = spoken.replace(/\b1\.\s/g, "First, ");
    spoken = spoken.replace(/\b2\.\s/g, "Next, ");
    spoken = spoken.replace(/\b3\.\s/g, "Additionally, ");

    return spoken.trim();
  }
}

export const naturalLanguageRewriter = new NaturalLanguageRewriter();
