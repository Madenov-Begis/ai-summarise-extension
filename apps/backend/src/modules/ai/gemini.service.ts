import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI, type GenerateContentResponse } from '@google/genai';

@Injectable()
export class GeminiService {
  private ai: GoogleGenAI;
  private readonly logger = new Logger(GeminiService.name);
  private static readonly MAX_RETRIES = 3;

  constructor(private config: ConfigService) {
    const apiKey = config.get<string>('GEMINI_API_KEY');
    if (apiKey) {
      this.ai = new GoogleGenAI({ apiKey });
    } else {
      this.logger.warn('GEMINI_API_KEY is not set. AI features will not work.');
    }
  }

  private getAI(): GoogleGenAI {
    if (!this.ai) {
      throw new Error('Gemini API key is not configured');
    }
    return this.ai;
  }

  /**
   * Retry wrapper with exponential backoff.
   * Retries on transient errors (429, 500, 503).
   */
  private async withRetry<T>(
    operation: () => Promise<T>,
    actionName: string,
  ): Promise<T> {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt < GeminiService.MAX_RETRIES; attempt++) {
      try {
        return await operation();
      } catch (error: any) {
        lastError = error;
        const status = error?.status || error?.httpStatusCode;
        const isRetryable = [429, 500, 503].includes(status) ||
          error?.message?.includes('RESOURCE_EXHAUSTED') ||
          error?.message?.includes('INTERNAL');

        if (!isRetryable || attempt === GeminiService.MAX_RETRIES - 1) {
          this.logger.error(
            `${actionName} failed after ${attempt + 1} attempt(s): ${error.message}`,
          );
          throw error;
        }

        const delay = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s
        this.logger.warn(
          `${actionName} attempt ${attempt + 1} failed, retrying in ${delay}ms...`,
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  }

  /**
   * Returns token usage from a Gemini response, if available.
   */
  private getTokenCount(response: GenerateContentResponse): number {
    return response.usageMetadata?.totalTokenCount ?? 0;
  }

  async summarize(content: string): Promise<{ text: string; tokens: number }> {
    const response = await this.withRetry(
      () =>
        this.getAI().models.generateContent({
          model: 'gemini-2.0-flash',
          config: {
            maxOutputTokens: 500,
            temperature: 0.7,
            systemInstruction: `You are a helpful assistant that summarizes web page content.
Create a concise summary with 5-7 bullet points.
Output in markdown format.
Focus on the most important information.`,
          },
          contents: `Summarize the following content:\n\n${content}`,
        }),
      'summarize',
    );

    return {
      text: response.text || 'Unable to generate summary',
      tokens: this.getTokenCount(response),
    };
  }

  async explain(content: string): Promise<{ text: string; tokens: number }> {
    const response = await this.withRetry(
      () =>
        this.getAI().models.generateContent({
          model: 'gemini-2.0-flash',
          config: {
            maxOutputTokens: 600,
            temperature: 0.7,
            systemInstruction: `You are a helpful assistant that explains complex content in simple terms.
Use simple language that a non-expert can understand.
Avoid jargon and technical terms.
Output in markdown format.`,
          },
          contents: `Explain the following content in simple terms:\n\n${content}`,
        }),
      'explain',
    );

    return {
      text: response.text || 'Unable to generate explanation',
      tokens: this.getTokenCount(response),
    };
  }

  async extract(content: string): Promise<{ text: string; tokens: number }> {
    const response = await this.withRetry(
      () =>
        this.getAI().models.generateContent({
          model: 'gemini-2.0-flash',
          config: {
            maxOutputTokens: 700,
            temperature: 0.7,
            systemInstruction: `You are a helpful assistant that extracts key information from content.
Structure your response as:
## Key Ideas
- List the main ideas

## Risks (if applicable)
- List any risks or concerns mentioned

## Action Items (if applicable)
- List any recommended actions

Output in markdown format.`,
          },
          contents: `Extract key points from the following content:\n\n${content}`,
        }),
      'extract',
    );

    return {
      text: response.text || 'Unable to extract key points',
      tokens: this.getTokenCount(response),
    };
  }

  async translate(
    content: string,
    targetLanguage: string,
  ): Promise<{ text: string; tokens: number }> {
    const languageNames: Record<string, string> = {
      es: 'Spanish',
      de: 'German',
      fr: 'French',
      en: 'English',
    };

    const response = await this.withRetry(
      () =>
        this.getAI().models.generateContent({
          model: 'gemini-2.0-flash',
          config: {
            maxOutputTokens: 2000,
            temperature: 0.3,
            systemInstruction: `You are a professional translator.
Translate the content to ${languageNames[targetLanguage] || targetLanguage}.
Maintain the original meaning and tone.
Output the translation only, without any additional comments.`,
          },
          contents: content,
        }),
      'translate',
    );

    return {
      text: response.text || 'Unable to translate',
      tokens: this.getTokenCount(response),
    };
  }
}
