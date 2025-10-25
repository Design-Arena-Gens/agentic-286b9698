import { TradeSignal } from '../agents/decision-agent';

export interface Position {
  id: string;
  symbol: string;
  side: 'LONG' | 'SHORT';
  entry: number;
  size: number;
  stopLoss: number;
  takeProfit: number;
  currentPrice: number;
  pnl: number;
  pnlPercent: number;
  status: 'OPEN' | 'CLOSED';
  openTime: Date;
  closeTime?: Date;
  signal: TradeSignal;
}

export interface ExecutionResult {
  success: boolean;
  positionId?: string;
  message: string;
  timestamp: Date;
}

export class SignalGenerator {
  private positions: Map<string, Position> = new Map();
  private tradeHistory: Position[] = [];
  private maxPositions = 5;

  async executeSignal(
    signal: TradeSignal,
    symbol: string,
    size: number = 1,
    mode: 'paper' | 'live' = 'paper'
  ): Promise<ExecutionResult> {
    // Check if action is tradeable
    if (signal.action === 'HOLD') {
      return {
        success: false,
        message: 'Signal action is HOLD - no trade executed',
        timestamp: new Date(),
      };
    }

    // Check position limits
    if (this.positions.size >= this.maxPositions) {
      return {
        success: false,
        message: `Maximum positions (${this.maxPositions}) reached`,
        timestamp: new Date(),
      };
    }

    // Check for existing position in same symbol
    const existingPosition = Array.from(this.positions.values()).find(
      p => p.symbol === symbol && p.status === 'OPEN'
    );

    if (existingPosition) {
      return {
        success: false,
        message: `Position already exists for ${symbol}`,
        timestamp: new Date(),
      };
    }

    // Create position
    const positionId = this.generatePositionId();
    const position: Position = {
      id: positionId,
      symbol,
      side: signal.action === 'BUY' ? 'LONG' : 'SHORT',
      entry: signal.entry,
      size,
      stopLoss: signal.stopLoss,
      takeProfit: signal.takeProfit,
      currentPrice: signal.entry,
      pnl: 0,
      pnlPercent: 0,
      status: 'OPEN',
      openTime: new Date(),
      signal,
    };

    this.positions.set(positionId, position);

    // In live mode, would execute via broker API here
    if (mode === 'live') {
      // TODO: Implement NinjaTrader API integration
      console.log('[LIVE MODE] Would execute trade:', position);
    }

    return {
      success: true,
      positionId,
      message: `${mode.toUpperCase()}: Opened ${position.side} position for ${symbol} at ${signal.entry}`,
      timestamp: new Date(),
    };
  }

  updatePositionPrice(positionId: string, currentPrice: number): void {
    const position = this.positions.get(positionId);
    if (!position || position.status !== 'OPEN') return;

    position.currentPrice = currentPrice;

    // Calculate PnL
    if (position.side === 'LONG') {
      position.pnl = (currentPrice - position.entry) * position.size;
    } else {
      position.pnl = (position.entry - currentPrice) * position.size;
    }

    position.pnlPercent = (position.pnl / (position.entry * position.size)) * 100;

    // Check stop loss
    if (
      (position.side === 'LONG' && currentPrice <= position.stopLoss) ||
      (position.side === 'SHORT' && currentPrice >= position.stopLoss)
    ) {
      this.closePosition(positionId, currentPrice, 'Stop Loss Hit');
    }

    // Check take profit
    if (
      (position.side === 'LONG' && currentPrice >= position.takeProfit) ||
      (position.side === 'SHORT' && currentPrice <= position.takeProfit)
    ) {
      this.closePosition(positionId, currentPrice, 'Take Profit Hit');
    }
  }

  closePosition(positionId: string, exitPrice: number, reason: string): ExecutionResult {
    const position = this.positions.get(positionId);
    if (!position || position.status !== 'OPEN') {
      return {
        success: false,
        message: 'Position not found or already closed',
        timestamp: new Date(),
      };
    }

    // Update final PnL
    if (position.side === 'LONG') {
      position.pnl = (exitPrice - position.entry) * position.size;
    } else {
      position.pnl = (position.entry - exitPrice) * position.size;
    }

    position.pnlPercent = (position.pnl / (position.entry * position.size)) * 100;
    position.currentPrice = exitPrice;
    position.status = 'CLOSED';
    position.closeTime = new Date();

    // Move to history
    this.tradeHistory.unshift(position);
    this.positions.delete(positionId);

    return {
      success: true,
      positionId,
      message: `Closed ${position.side} ${position.symbol} at ${exitPrice}. PnL: ${position.pnl.toFixed(2)} (${position.pnlPercent.toFixed(2)}%). Reason: ${reason}`,
      timestamp: new Date(),
    };
  }

  getOpenPositions(): Position[] {
    return Array.from(this.positions.values());
  }

  getTradeHistory(limit: number = 50): Position[] {
    return this.tradeHistory.slice(0, limit);
  }

  getPerformanceStats(): {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    totalPnl: number;
    averagePnl: number;
    largestWin: number;
    largestLoss: number;
  } {
    const closedTrades = this.tradeHistory;
    const winningTrades = closedTrades.filter(p => p.pnl > 0);
    const losingTrades = closedTrades.filter(p => p.pnl < 0);

    const totalPnl = closedTrades.reduce((sum, p) => sum + p.pnl, 0);
    const pnls = closedTrades.map(p => p.pnl);

    return {
      totalTrades: closedTrades.length,
      winningTrades: winningTrades.length,
      losingTrades: losingTrades.length,
      winRate: closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0,
      totalPnl,
      averagePnl: closedTrades.length > 0 ? totalPnl / closedTrades.length : 0,
      largestWin: pnls.length > 0 ? Math.max(...pnls) : 0,
      largestLoss: pnls.length > 0 ? Math.min(...pnls) : 0,
    };
  }

  private generatePositionId(): string {
    return `POS_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  clearHistory(): void {
    this.tradeHistory = [];
  }

  setMaxPositions(max: number): void {
    this.maxPositions = max;
  }
}

let signalGeneratorInstance: SignalGenerator | null = null;

export function getSignalGenerator(): SignalGenerator {
  if (!signalGeneratorInstance) {
    signalGeneratorInstance = new SignalGenerator();
  }
  return signalGeneratorInstance;
}
