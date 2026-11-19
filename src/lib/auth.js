import jwt from 'jsonwebtoken';
import prisma from './db';

// Secrets are read when a token is signed or verified, not at import time, so a
// missing value fails the request instead of the build. Production never falls
// back to a default: a public fallback would let anyone forge tokens.
function secret(name) {
  const value = process.env[name];
  if (value) return value;
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`${name} is not set`);
  }
  return `dev-only-${name}`;
}
const accessSecret = () => secret('JWT_ACCESS_SECRET');
const refreshSecret = () => secret('JWT_REFRESH_SECRET');

const ACCESS_TOKEN_EXPIRY = '15m'; // 15 minutes
const REFRESH_TOKEN_EXPIRY_DAYS = 7; // 7 days

/**
 * Generate Access and Refresh tokens for a user.
 */
export async function generateTokens(user) {
  const payload = {
    userId: user.id,
    tenantId: user.tenantId,
    role: user.role,
    email: user.email,
    name: user.name
  };

  const accessToken = jwt.sign(payload, accessSecret(), {
    expiresIn: ACCESS_TOKEN_EXPIRY
  });

  // Create refresh token in DB
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

  const refreshToken = jwt.sign(
    { userId: user.id, jti: Math.random().toString(36).substring(7) },
    refreshSecret(),
    { expiresIn: `${REFRESH_TOKEN_EXPIRY_DAYS}d` }
  );

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt
    }
  });

  return { accessToken, refreshToken };
}

/**
 * Verify access token and return payload.
 */
export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, accessSecret());
  } catch (error) {
    return null;
  }
}

/**
 * Verify refresh token, handle rotation, and detect reuse.
 */
export async function rotateRefreshToken(tokenStr) {
  try {
    // 1. Verify signature and expiry
    const payload = jwt.verify(tokenStr, refreshSecret());
    
    // 2. Lookup token in DB
    const dbToken = await prisma.refreshToken.findUnique({
      where: { token: tokenStr },
      include: { user: true }
    });

    if (!dbToken) {
      throw new Error('Token not found');
    }

    // 3. Reuse Detection: If token is already revoked, revoke ALL tokens in family (user's tokens)
    if (dbToken.revoked) {
      console.warn(`Reuse detected! Revoking all refresh tokens for user ${dbToken.userId}`);
      await prisma.refreshToken.updateMany({
        where: { userId: dbToken.userId },
        data: { revoked: true }
      });
      throw new Error('Refresh token has already been used');
    }

    // 4. Mark old token as revoked
    const newTokenStr = jwt.sign(
      { userId: dbToken.userId },
      refreshSecret(),
      { expiresIn: `${REFRESH_TOKEN_EXPIRY_DAYS}d` }
    );

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

    // Update old token and insert new token
    await prisma.$transaction([
      prisma.refreshToken.update({
        where: { id: dbToken.id },
        data: {
          revoked: true,
          replacedBy: newTokenStr
        }
      }),
      prisma.refreshToken.create({
        data: {
          token: newTokenStr,
          userId: dbToken.userId,
          expiresAt
        }
      })
    ]);

    // Generate new access token
    const newAccessToken = jwt.sign(
      {
        userId: dbToken.user.id,
        tenantId: dbToken.user.tenantId,
        role: dbToken.user.role,
        email: dbToken.user.email,
        name: dbToken.user.name
      },
      accessSecret(),
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );

    return { accessToken: newAccessToken, refreshToken: newTokenStr, user: dbToken.user };
  } catch (error) {
    console.error('Refresh token rotation failed:', error.message);
    return null;
  }
}

/**
 * Authenticate incoming Next.js API Request.
 * Reads Authorization header or access_token cookie.
 */
export async function authenticate(req) {
  // Try Authorization header first
  let token = null;
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  }

  // Fallback to cookie
  if (!token) {
    const cookieHeader = req.headers.get('cookie') || '';
    const cookies = Object.fromEntries(
      cookieHeader.split(';').map(c => c.trim().split('='))
    );
    token = cookies['access_token'];
  }

  if (!token) {
    return null;
  }

  const decoded = verifyAccessToken(token);
  if (!decoded) {
    return null;
  }

  return decoded;
}
