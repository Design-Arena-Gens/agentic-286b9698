import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';

export interface AIResponse {
  content: string;
  model: string;
  confidence: number;
  reasoning?: string;
  timestamp: Date;
}

export interface MarketContext {
  currentPrice: number;
  orderFlow: any[];
  recentTrades: any[];
  keyLevels: { support: number[]; resistance: number[] };
  timeframe: string;
}

export interface TradeMemory {
  id: string;
  timestamp: Date;
  context: MarketContext;
  decision: string;
  outcome?: 'win' | 'loss' | 'breakeven';
  pnl?: number;
}

export class MultiLLMEngine {
  private anthropic: Anthropic | null = null;
  private openai: OpenAI | null = null;
  private memory: TradeMemory[] = [];
  private maxMemory = 100;

  constructor() {
    if (process.env.ANTHROPIC_API_KEY) {
      this.anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });
    }
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }
  }

  async analyzeWithClaude(
    prompt: string,
    context: MarketContext,
    systemPrompt?: string
  ): Promise<AIResponse> {
    if (!this.anthropic) {
      throw new Error('Claude API not configured');
    }

    const relevantMemory = this.getRelevantMemory(context);
    const memoryContext = this.formatMemoryContext(relevantMemory);

    const fullPrompt = `${systemPrompt || this.getDefaultSystemPrompt()}

Market Context:
${JSON.stringify(context, null, 2)}

Recent Similar Situations:
${memoryContext}

Analysis Request:
${prompt}`;

    try {
      const message = await this.anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4096,
        temperature: 0.3,
        messages: [
          {
            role: 'user',
            content: fullPrompt,
          },
        ],
      });

      const content = message.content[0].type === 'text' ? message.content[0].text : '';

      return {
        content,
        model: 'claude-sonnet-4',
        confidence: this.extractConfidence(content),
        timestamp: new Date(),
      };
    } catch (error) {
      console.error('Claude API error:', error);
      throw error;
    }
  }

  async analyzeWithGPT(
    prompt: string,
    context: MarketContext,
    systemPrompt?: string
  ): Promise<AIResponse> {
    if (!this.openai) {
      throw new Error('OpenAI API not configured');
    }

    const relevantMemory = this.getRelevantMemory(context);
    const memoryContext = this.formatMemoryContext(relevantMemory);

    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: systemPrompt || this.getDefaultSystemPrompt(),
          },
          {
            role: 'user',
            content: `Market Context:\n${JSON.stringify(context, null, 2)}\n\nRecent Memory:\n${memoryContext}\n\n${prompt}`,
          },
        ],
        temperature: 0.3,
        max_tokens: 4096,
      });

      const content = completion.choices[0]?.message?.content || '';

      return {
        content,
        model: 'gpt-4o',
        confidence: this.extractConfidence(content),
        timestamp: new Date(),
      };
    } catch (error) {
      console.error('GPT API error:', error);
      throw error;
    }
  }

  async analyzeWithEnsemble(
    prompt: string,
    context: MarketContext
  ): Promise<AIResponse> {
    const results: AIResponse[] = [];

    try {
      if (this.anthropic) {
        const claudeResult = await this.analyzeWithClaude(prompt, context);
        results.push(claudeResult);
      }
    } catch (error) {
      console.error('Claude ensemble error:', error);
    }

    try {
      if (this.openai) {
        const gptResult = await this.analyzeWithGPT(prompt, context);
        results.push(gptResult);
      }
    } catch (error) {
      console.error('GPT ensemble error:', error);
    }

    if (results.length === 0) {
      throw new Error('All AI models failed');
    }

    // Return highest confidence result or aggregate
    results.sort((a, b) => b.confidence - a.confidence);

    return {
      content: results[0].content,
      model: 'ensemble',
      confidence: results.reduce((sum, r) => sum + r.confidence, 0) / results.length,
      reasoning: `Analyzed by ${results.length} models: ${results.map(r => r.model).join(', ')}`,
      timestamp: new Date(),
    };
  }

  private getDefaultSystemPrompt(): string {
    return `You are an expert institutional trading analyst specializing in order flow analysis and market microstructure.

Your role:
- Analyze order flow data, delta patterns, and volume imbalances
- Identify key support/resistance levels based on order flow
- Detect institutional activity and absorption patterns
- Provide actionable trade signals with specific entry, stop-loss, and take-profit levels
- Assign confidence scores (0-100) to your analysis

Always respond in JSON format:
{
  "signal": "BUY" | "SELL" | "HOLD",
  "confidence": 0-100,
  "entry": price,
  "stopLoss": price,
  "takeProfit": price,
  "reasoning": "detailed explanation",
  "keyFactors": ["factor1", "factor2", ...],
  "riskLevel": "LOW" | "MEDIUM" | "HIGH"
}`;
  }

  private extractConfidence(content: string): number {
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.confidence !== undefined) {
          return Math.min(100, Math.max(0, parsed.confidence));
        }
      }
    } catch (e) {
      // Fallback confidence extraction
    }

    // Keyword-based confidence
    const lowConfKeywords = ['uncertain', 'unclear', 'possibly', 'maybe'];
    const highConfKeywords = ['strong', 'clear', 'definite', 'confident'];

    const lower = content.toLowerCase();
    const hasLowConf = lowConfKeywords.some(k => lower.includes(k));
    const hasHighConf = highConfKeywords.some(k => lower.includes(k));

    if (hasHighConf && !hasLowConf) return 80;
    if (hasLowConf && !hasHighConf) return 40;
    return 60;
  }

  addMemory(memory: TradeMemory): void {
    this.memory.unshift(memory);
    if (this.memory.length > this.maxMemory) {
      this.memory = this.memory.slice(0, this.maxMemory);
    }
  }

  private getRelevantMemory(context: MarketContext): TradeMemory[] {
    // Simple similarity: find memories with similar price ranges
    const priceRange = context.currentPrice * 0.02; // 2% range

    return this.memory
      .filter(
        m =>
          Math.abs(m.context.currentPrice - context.currentPrice) < priceRange &&
          m.context.timeframe === context.timeframe
      )
      .slice(0, 5);
  }

  private formatMemoryContext(memories: TradeMemory[]): string {
    if (memories.length === 0) {
      return 'No relevant historical context available.';
    }

    return memories
      .map(
        (m, i) =>
          `${i + 1}. ${m.timestamp.toISOString()}: ${m.decision} → ${m.outcome || 'pending'} ${
            m.pnl ? `(PnL: ${m.pnl.toFixed(2)})` : ''
          }`
      )
      .join('\n');
  }

  getMemoryStats(): { total: number; wins: number; losses: number; winRate: number } {
    const completed = this.memory.filter(m => m.outcome);
    const wins = completed.filter(m => m.outcome === 'win').length;
    const losses = completed.filter(m => m.outcome === 'loss').length;

    return {
      total: this.memory.length,
      wins,
      losses,
      winRate: completed.length > 0 ? (wins / completed.length) * 100 : 0,
    };
  }
}

let llmInstance: MultiLLMEngine | null = null;

export function getLLMEngine(): MultiLLMEngine {
  if (!llmInstance) {
    llmInstance = new MultiLLMEngine();
  }
  return llmInstance;
}
