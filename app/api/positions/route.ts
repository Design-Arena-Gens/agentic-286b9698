import { NextRequest, NextResponse } from 'next/server';
import { getSignalGenerator } from '@/lib/trading/signal-generator';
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
    const openPositions = signalGen.getOpenPositions();

    return NextResponse.json({
      success: true,
      positions: openPositions,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get('authorization'));
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const positionId = searchParams.get('id');
    const exitPrice = parseFloat(searchParams.get('exitPrice') || '0');

    if (!positionId || !exitPrice) {
      return NextResponse.json(
        { error: 'Position ID and exit price required' },
        { status: 400 }
      );
    }

    const signalGen = getSignalGenerator();
    const result = signalGen.closePosition(positionId, exitPrice, 'Manual close');

    return NextResponse.json({
      success: result.success,
      message: result.message,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
