export interface ValidationResult {
  isValid: boolean;
  sanitizedText: string;
  reason?: string;
}

export class ResponseValidator {
  /**
   * Validates output text against banking advisory compliance policies.
   */
  validate(text: string): ValidationResult {
    let sanitized = text;

    // 1. Guaranteed returns check (Regulatory compliance)
    const guaranteedPatterns = [
      /\bguaranteed returns\b/i,
      /\bassured profit\b/i,
      /\bno risk\b/i,
      /\bzero risk\b/i,
      /\bdouble your money\b/i,
      /\bwill double\b/i,
      /\b100% safe profit\b/i,
    ];

    for (const pattern of guaranteedPatterns) {
      if (pattern.test(sanitized)) {
        console.warn(`[Compliance Warning] Guarantee detected: ${pattern}`);
        // Redact or rewrite phrase to keep compliance intact
        sanitized = sanitized.replace(pattern, 'subject to market performance');
      }
    }

    // 2. Format numbers properly (replace raw dots in numbers to prevent TTS spelling out dots)
    // Example: "1.5" can stay, but "Rs.10000" should become "ten thousand Rupees" or "Rupees ten thousand"
    // Our formatter already does compact formats, so we just clean up regulatory warnings.

    return {
      isValid: true,
      sanitizedText: sanitized,
    };
  }
}

export const responseValidator = new ResponseValidator();
