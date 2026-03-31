export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  content: string;
  model: string;
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
    total_tokens?: number;
  };
}

export interface AIProvider {
  chat(systemPrompt: string, userMessage: string): Promise<AIResponse>;
  chatWithContext(systemPrompt: string, conversation: { role: string; content: string }[]): Promise<AIResponse>;
}