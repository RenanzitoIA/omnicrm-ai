import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { AIProvider, AIMessage, AIResponse } from '../types/ai';

export class AIService {
  private openai: OpenAI | null = null;
  private anthropic: Anthropic | null = null;
  private provider: 'openai' | 'anthropic' | 'minimax' = 'openai';

  constructor() {
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      this.provider = 'openai';
    } else if (process.env.ANTHROPIC_API_KEY) {
      this.anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
      this.provider = 'anthropic';
    }
  }

  async chat(
    systemPrompt: string,
    userMessage: string,
    context?: Record<string, unknown>
  ): Promise<AIResponse> {
    const messages: AIMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage }
    ];

    try {
      if (this.provider === 'openai' && this.openai) {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4-turbo',
          messages: messages as any,
          temperature: 0.7,
          max_tokens: 2000
        });

        return {
          content: response.choices[0]?.message?.content || '',
          model: 'gpt-4-turbo',
          usage: response.usage
        };
      }

      if (this.provider === 'anthropic' && this.anthropic) {
        const response = await this.anthropic.messages.create({
          model: 'claude-3-opus-20240229',
          max_tokens: 2000,
          system: systemPrompt,
          messages: [{ role: 'user', content: userMessage }]
        });

        return {
          content: response.content[0].type === 'text' ? response.content[0].text : '',
          model: 'claude-3-opus',
          usage: { input_tokens: response.usage.input_tokens, output_tokens: response.usage.output_tokens }
        };
      }

      return { content: 'Provedor de IA não configurado', model: 'none' };
    } catch (error) {
      console.error('AI Service Error:', error);
      return { content: `Erro: ${error}`, model: 'none' };
    }
  }

  async chatWithContext(
    systemPrompt: string,
    conversation: { role: string; content: string }[]
  ): Promise<AIResponse> {
    try {
      if (this.provider === 'openai' && this.openai) {
        const messages = [
          { role: 'system', content: systemPrompt },
          ...conversation as any
        ];

        const response = await this.openai.chat.completions.create({
          model: 'gpt-4-turbo',
          messages: messages,
          temperature: 0.7,
          max_tokens: 2000
        });

        return {
          content: response.choices[0]?.message?.content || '',
          model: 'gpt-4-turbo',
          usage: response.usage
        };
      }

      if (this.provider === 'anthropic' && this.anthropic) {
        const response = await this.anthropic.messages.create({
          model: 'claude-3-opus-20240229',
          max_tokens: 2000,
          system: systemPrompt,
          messages: conversation as any
        });

        return {
          content: response.content[0].type === 'text' ? response.content[0].text : '',
          model: 'claude-3-opus',
          usage: { input_tokens: response.usage.input_tokens, output_tokens: response.usage.output_tokens }
        };
      }

      return { content: 'Provedor de IA não configurado', model: 'none' };
    } catch (error) {
      console.error('AI Service Error:', error);
      return { content: `Erro: ${error}`, model: 'none' };
    }
  }

  getProvider(): string {
    return this.provider;
  }
}

export const aiService = new AIService();