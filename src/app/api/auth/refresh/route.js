export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { rotateRefreshToken } from '../../../../lib/auth';
import { serialize } from 'cookie';

export async function POST(req) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const cookies = Object.fromEntries(
      cookieHeader.split(';').map(c => c.trim().split('='))
    );
    const token = cookies['refresh_token'];

    if (!token) {
      return NextResponse.json({ error: 'Refresh token not found' }, { status: 401 });
    }

    const rotated = await rotateRefreshToken(token);
    if (!rotated) {
      return NextResponse.json({ error: 'Invalid or expired refresh token' }, { status: 401 });
    }

    const { accessToken, refreshToken, user } = rotated;

    // Set new rotated refresh token cookie
    const cookie = serialize('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60,
      path: '/'
    });

    const response = NextResponse.json({
      success: true,
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId
      }
    });

    response.headers.set('Set-Cookie', cookie);
    return response;
  } catch (error) {
    console.error('Token refresh failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
