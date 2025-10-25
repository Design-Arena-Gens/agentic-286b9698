import { NextRequest, NextResponse } from 'next/server';
import { getDecisionAgent } from '@/lib/agents/decision-agent';
import { getSignalGenerator } from '@/lib/trading/signal-generator';
import { verifyToken, extractTokenFromHeader } from '@/lib/auth/jwt';
import { checkRateLimit, getRateLimitHeaders } from '@/lib/auth/rate-limit';

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    // Auth check
    const token = extractTokenFromHeader(request.headers.get('authorization'));
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Rate limiting
    const rateLimitResult = await checkRateLimit(user.userId);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        {
          status: 429,
          headers: getRateLimitHeaders(rateLimitResult),
        }
      );
    }

    // Parse request
    const formData = await request.formData();
    const file = formData.get('image') as File;
    const sessionId = formData.get('sessionId') as string || `session_${Date.now()}`;
    const symbol = formData.get('symbol') as string || 'ES';
    const autoExecute = formData.get('autoExecute') === 'true';

    if (!file) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Analyze screenshot
    const agent = getDecisionAgent();
    const signal = await agent.analyzeScreenshot(buffer, sessionId);

    // Auto execute if enabled
    let executionResult = null;
    if (autoExecute && signal.action !== 'HOLD') {
      const signalGen = getSignalGenerator();
      executionResult = await signalGen.executeSignal(signal, symbol, 1, 'paper');
    }

    return NextResponse.json(
      {
        success: true,
        signal,
        execution: executionResult,
        sessionId,
      },
      {
        headers: getRateLimitHeaders(rateLimitResult),
      }
    );
  } catch (error: any) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: error.message || 'Analysis failed' },
      { status: 500 }
    );
  }
}
