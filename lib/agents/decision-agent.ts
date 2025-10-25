import { getLLMEngine, MarketContext, TradeMemory } from '../ai/multi-llm';
import { getOCREngine } from '../ocr/advanced-ocr';

export interface TradeSignal {
  action: 'BUY' | 'SELL' | 'HOLD' | 'CLOSE';
  confidence: number;
  entry: number;
  stopLoss: number;
  takeProfit: number;
  reasoning: string;
  keyFactors: string[];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  timestamp: Date;
  sessionId: string;
}

export interface AgentConfig {
  minConfidence: number;
  maxRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  enableAutoTrade: boolean;
  useEnsemble: boolean;
  timeframe: string;
}

export class DecisionAgent {
  private config: AgentConfig;
  private llmEngine;
  private ocrEngine;
  private activeSignals: Map<string, TradeSignal> = new Map();

  constructor(config: Partial<AgentConfig> = {}) {
    this.config = {
      minConfidence: 60,
      maxRiskLevel: 'MEDIUM',
      enableAutoTrade: false,
      useEnsemble: true,
      timeframe: '5m',
      ...config,
    };
    this.llmEngine = getLLMEngine();
    this.ocrEngine = getOCREngine();
  }

  async analyzeScreenshot(imageBuffer: Buffer, sessionId: string): Promise<TradeSignal> {
    // Step 1: Extract order flow data
    const ocrResult = await this.ocrEngine.extractOrderFlow(imageBuffer);
    const keyLevels = await this.ocrEngine.detectKeyLevels(imageBuffer);

    if (ocrResult.length === 0) {
      throw new Error('No order flow data detected in screenshot');
    }

    // Step 2: Build market context
    const currentPrice = ocrResult[0].price;
    const context: MarketContext = {
      currentPrice,
      orderFlow: ocrResult.map(d => ({
        price: d.price,
        bid: d.bidVolume,
        ask: d.askVolume,
        delta: d.delta,
      })),
      recentTrades: ocrResult.slice(0, 10),
      keyLevels,
      timeframe: this.config.timeframe,
    };

    // Step 3: Analyze with LLM
    const prompt = `Analyze this order flow data and provide a trading signal.

Current Price: ${currentPrice}
Support Levels: ${keyLevels.support.join(', ')}
Resistance Levels: ${keyLevels.resistance.join(', ')}

Order Flow Summary:
${this.summarizeOrderFlow(ocrResult)}

Provide a detailed analysis with entry, stop-loss, and take-profit levels.`;

    const aiResponse = this.config.useEnsemble
      ? await this.llmEngine.analyzeWithEnsemble(prompt, context)
      : await this.llmEngine.analyzeWithClaude(prompt, context);

    // Step 4: Parse AI response and create signal
    const signal = this.parseAIResponse(aiResponse.content, sessionId, currentPrice);

    // Step 5: Validate signal against config
    if (signal.confidence < this.config.minConfidence) {
      signal.action = 'HOLD';
      signal.reasoning = `Confidence ${signal.confidence}% below threshold ${this.config.minConfidence}%. ${signal.reasoning}`;
    }

    const riskOrder = { LOW: 1, MEDIUM: 2, HIGH: 3 };
    if (riskOrder[signal.riskLevel] > riskOrder[this.config.maxRiskLevel]) {
      signal.action = 'HOLD';
      signal.reasoning = `Risk level ${signal.riskLevel} exceeds maximum ${this.config.maxRiskLevel}. ${signal.reasoning}`;
    }

    // Step 6: Store active signal
    this.activeSignals.set(sessionId, signal);

    return signal;
  }

  private summarizeOrderFlow(orderFlow: any[]): string {
    const totalDelta = orderFlow.reduce((sum, d) => sum + d.delta, 0);
    const avgDelta = totalDelta / orderFlow.length;
    const positiveDelta = orderFlow.filter(d => d.delta > 0).length;
    const negativeDelta = orderFlow.filter(d => d.delta < 0).length;

    return `
Total Delta: ${totalDelta.toFixed(2)}
Average Delta: ${avgDelta.toFixed(2)}
Positive Delta Levels: ${positiveDelta}
Negative Delta Levels: ${negativeDelta}
Delta Bias: ${totalDelta > 0 ? 'BULLISH' : 'BEARISH'}
    `.trim();
  }

  private parseAIResponse(content: string, sessionId: string, fallbackPrice: number): TradeSignal {
    try {
      // Try to extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);

        return {
          action: parsed.signal || 'HOLD',
          confidence: Math.min(100, Math.max(0, parsed.confidence || 50)),
          entry: parsed.entry || fallbackPrice,
          stopLoss: parsed.stopLoss || fallbackPrice * 0.99,
          takeProfit: parsed.takeProfit || fallbackPrice * 1.01,
          reasoning: parsed.reasoning || 'AI analysis completed',
          keyFactors: parsed.keyFactors || [],
          riskLevel: parsed.riskLevel || 'MEDIUM',
          timestamp: new Date(),
          sessionId,
        };
      }
    } catch (e) {
      console.error('Failed to parse AI response as JSON:', e);
    }

    // Fallback parsing
    const signal: TradeSignal = {
      action: 'HOLD',
      confidence: 50,
      entry: fallbackPrice,
      stopLoss: fallbackPrice * 0.99,
      takeProfit: fallbackPrice * 1.01,
      reasoning: content.slice(0, 500),
      keyFactors: [],
      riskLevel: 'MEDIUM',
      timestamp: new Date(),
      sessionId,
    };

    const lower = content.toLowerCase();
    if (lower.includes('buy') || lower.includes('long')) signal.action = 'BUY';
    else if (lower.includes('sell') || lower.includes('short')) signal.action = 'SELL';

    return signal;
  }

  async updateSignalOutcome(
    sessionId: string,
    outcome: 'win' | 'loss' | 'breakeven',
    pnl: number
  ): Promise<void> {
    const signal = this.activeSignals.get(sessionId);
    if (!signal) {
      throw new Error(`No active signal found for session ${sessionId}`);
    }

    // Create trade memory
    const memory: TradeMemory = {
      id: sessionId,
      timestamp: signal.timestamp,
      context: {
        currentPrice: signal.entry,
        orderFlow: [],
        recentTrades: [],
        keyLevels: { support: [], resistance: [] },
        timeframe: this.config.timeframe,
      },
      decision: `${signal.action} at ${signal.entry}`,
      outcome,
      pnl,
    };

    this.llmEngine.addMemory(memory);
    this.activeSignals.delete(sessionId);
  }

  getActiveSignals(): TradeSignal[] {
    return Array.from(this.activeSignals.values());
  }

  getMemoryStats() {
    return this.llmEngine.getMemoryStats();
  }

  updateConfig(newConfig: Partial<AgentConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  getConfig(): AgentConfig {
    return { ...this.config };
  }
}

let agentInstance: DecisionAgent | null = null;

export function getDecisionAgent(): DecisionAgent {
  if (!agentInstance) {
    agentInstance = new DecisionAgent();
  }
  return agentInstance;
}
