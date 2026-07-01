export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '../../../../lib/db';
import { generateTokens } from '../../../../lib/auth';
import { sanitizeString, isValidEmail, logAudit } from '../../../../lib/security';
import { seedTenantData } from '../../../../lib/seeder';
import bcrypt from 'bcryptjs';
import { serialize } from 'cookie';

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, password, name, tenantName, industry, tone } = body;

    // Validation
    if (!email || !password || !name || !tenantName || !industry) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    // Check email uniqueness
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const sanitizedName = sanitizeString(name);
    const sanitizedTenantName = sanitizeString(tenantName);
    const sanitizedIndustry = sanitizeString(industry);
    const sanitizedTone = sanitizeString(tone || 'professional');

    const passwordHash = await bcrypt.hash(password, 10);

    // Create Tenant and User sequentially to avoid PgBouncer transaction routing issues on Vercel
    const tenant = await prisma.tenant.create({
      data: {
        name: sanitizedTenantName,
        industry: sanitizedIndustry,
        tone: sanitizedTone
      }
    });

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: sanitizedName,
        role: 'ADMIN',
        tenantId: tenant.id
      }
    });

    // Create a single welcome contact instead of a massive seed payload to prevent Vercel PgBouncer timeouts
    await prisma.contact.create({
      data: {
        name: 'Welcome Bot',
        email: 'hello@darexai.com',
        phone: '+15550000',
        tenantId: tenant.id
      }
    });

    // Generate JWT access & refresh tokens
    const { accessToken, refreshToken } = await generateTokens(user);

    // Set refresh token in secure HTTP-only cookie
    const cookie = serialize('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60,
      path: '/'
    });

    await logAudit({
      tenantId: tenant.id,
      userId: user.id,
      action: 'TENANT_ONBOARDED',
      details: `New Tenant "${tenant.name}" onboarded. Admin user: ${user.email}`,
      req
    });

    const response = NextResponse.json({
      success: true,
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        tenantName: tenant.name
      }
    });

    response.headers.set('Set-Cookie', cookie);
    return response;
  } catch (error) {
    console.error('Registration error:', error);
    // Expose the error message directly to the frontend for debugging Vercel deployment
    return NextResponse.json({ error: error.message || 'Internal Server Error', stack: error.stack }, { status: 500 });
  }
}
