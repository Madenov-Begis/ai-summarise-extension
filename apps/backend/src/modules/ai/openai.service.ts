import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class OpenAIService {
  private client: OpenAI;

  constructor(private config: ConfigService) {
    const apiKey = config.get('OPENAI_API_KEY');
    if (apiKey) {
      this.client = new OpenAI({ apiKey });
    } else {
      console.warn('OPENAI_API_KEY is not set. AI features will not work.');
    }
  }

  private getClient(): OpenAI {
    if (!this.client) {
      throw new Error('OpenAI API key is not configured');
    }
    return this.client;
  }

  async summarize(content: string): Promise<string> {
    const response = await this.getClient().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a helpful assistant that summarizes web page content.
Create a concise summary with 5-7 bullet points.
Output in markdown format.
Focus on the most important information.`,
        },
        {
          role: 'user',
          content: `Summarize the following content:\n\n${content}`,
        },
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return response.choices[0]?.message?.content || 'Unable to generate summary';
  }

  async explain(content: string): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a helpful assistant that explains complex content in simple terms.
Use simple language that a non-expert can understand.
Avoid jargon and technical terms.
Output in markdown format.`,
        },
        {
          role: 'user',
          content: `Explain the following content in simple terms:\n\n${content}`,
        },
      ],
      max_tokens: 600,
      temperature: 0.7,
    });

    return response.choices[0]?.message?.content || 'Unable to generate explanation';
  }

  async extract(content: string): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a helpful assistant that extracts key information from content.
Structure your response as:
## Key Ideas
- List the main ideas

## Risks (if applicable)
- List any risks or concerns mentioned

## Action Items (if applicable)
- List any recommended actions

Output in markdown format.`,
        },
        {
          role: 'user',
          content: `Extract key points from the following content:\n\n${content}`,
        },
      ],
      max_tokens: 700,
      temperature: 0.7,
    });

    return response.choices[0]?.message?.content || 'Unable to extract key points';
  }

  async translate(content: string, targetLanguage: string): Promise<string> {
    const languageNames: Record<string, string> = {
      es: 'Spanish',
      de: 'German',
      fr: 'French',
      en: 'English',
    };

    const response = await this.client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a professional translator.
Translate the content to ${languageNames[targetLanguage] || targetLanguage}.
Maintain the original meaning and tone.
Output the translation only, without any additional comments.`,
        },
        {
          role: 'user',
          content: content,
        },
      ],
      max_tokens: 2000,
      temperature: 0.3,
    });

    return response.choices[0]?.message?.content || 'Unable to translate';
  }
}
