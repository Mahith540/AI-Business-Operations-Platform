export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { serialize } from 'cookie';

export async function POST(req) {
  // Clear cookie by setting expiry to 0
  const cookie = serialize('refresh_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    path: '/'
  });

  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
  response.headers.set('Set-Cookie', cookie);
  return response;
}
