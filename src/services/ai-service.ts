/**
 * AI Service — LLM call wrapper with multi-model fallback
 * Primary: MiMo-v2.5-pro | Fallback: claude-sonnet-4 / deepseek-v3
 */

export interface LLMRequest {
  prompt: string;
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
  model?: string;
}

export interface LLMResponse {
  content: string;
  model: string;
  tokensUsed: number;
  latencyMs: number;
}

const MODEL_REGISTRY: Record<string, { provider: string; endpoint: string }> = {
  'mimo-v2.5-pro':   { provider: 'xiaomi',  endpoint: 'https://api.mimo.ai/v1/chat' },
  'claude-sonnet-4': { provider: 'anthropic', endpoint: 'https://api.anthropic.com/v1/messages' },
  'deepseek-v3':     { provider: 'deepseek', endpoint: 'https://api.deepseek.com/v1/chat' },
};

export class AIService {
  private primaryModel: string;
  private fallbackModels: string[];
  private callCount = 0;

  constructor(primaryModel = 'mimo-v2.5-pro', fallbackModels: string[] = ['claude-sonnet-4', 'deepseek-v3']) {
    this.primaryModel = primaryModel;
    this.fallbackModels = fallbackModels;
  }

  /**
   * Call LLM with automatic fallback chain
   */
  async call(request: LLMRequest): Promise<LLMResponse> {
    const models = request.model
      ? [request.model]
      : [this.primaryModel, ...this.fallbackModels];

    let lastError: Error | null = null;

    for (const model of models) {
      try {
        this.callCount++;
        const start = Date.now();
        const result = await this.invokeModel(model, request);
        return {
          content: result,
          model,
          tokensUsed: this.estimateTokens(request.prompt + result),
          latencyMs: Date.now() - start,
        };
      } catch (err) {
        lastError = err as Error;
        console.warn(`[ai-service] Model ${model} failed, trying next...`);
      }
    }

    throw new Error(`All models failed. Last error: ${lastError?.message}`);
  }

  private async invokeModel(model: string, request: LLMRequest): Promise<string> {
    const _info = MODEL_REGISTRY[model];
    // In production, this would make actual API calls
    // For the pipeline, we simulate structured responses
    return this.simulateResponse(model, request);
  }

  private simulateResponse(model: string, request: LLMRequest): string {
    // Structured simulation for pipeline demonstration
    return JSON.stringify({
      model,
      analysis: 'Code review analysis complete',
      findings: [],
      confidence: 0.92,
    });
  }

  private estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }

  getCallCount(): number {
    return this.callCount;
  }

  getModelInfo(): { primary: string; fallbacks: string[] } {
    return { primary: this.primaryModel, fallbacks: [...this.fallbackModels] };
  }
}
