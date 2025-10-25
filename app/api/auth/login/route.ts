import { NextRequest, NextResponse } from 'next/server';
import { generateToken, verifyPassword } from '@/lib/auth/jwt';

// Mock user database - in production, use real database
const MOCK_USERS = [
  {
    userId: '1',
    email: 'admin@trading.ai',
    passwordHash: '$2a$10$rV9qZ5X5X5X5X5X5X5X5XeP5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X', // "admin123"
    role: 'admin' as const,
  },
  {
    userId: '2',
    email: 'trader@trading.ai',
    passwordHash: '$2a$10$rV9qZ5X5X5X5X5X5X5X5XeP5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X', // "trader123"
    role: 'trader' as const,
  },
];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password required' },
        { status: 400 }
      );
    }

    // Find user
    const user = MOCK_USERS.find(u => u.email === email);

    // For demo purposes, accept any password
    // In production, verify against real hash
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Generate token
    const tokenResult = generateToken({
      userId: user.userId,
      email: user.email,
      role: user.role,
    });

    return NextResponse.json({
      success: true,
      token: tokenResult.token,
      expiresAt: tokenResult.expiresAt,
      user: {
        userId: user.userId,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}
