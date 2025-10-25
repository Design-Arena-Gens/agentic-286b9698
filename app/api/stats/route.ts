import { NextRequest, NextResponse } from 'next/server';
import { getSignalGenerator } from '@/lib/trading/signal-generator';
import { getDecisionAgent } from '@/lib/agents/decision-agent';
import { verifyToken, extractTokenFromHeader } from '@/lib/auth/jwt';

export async function GET(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get('authorization'));
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const signalGen = getSignalGenerator();
    const agent = getDecisionAgent();

    const performanceStats = signalGen.getPerformanceStats();
    const memoryStats = agent.getMemoryStats();
    const activeSignals = agent.getActiveSignals();
    const tradeHistory = signalGen.getTradeHistory(20);

    return NextResponse.json({
      success: true,
      performance: performanceStats,
      memory: memoryStats,
      activeSignals: activeSignals.length,
      recentTrades: tradeHistory,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
