export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '../../../../lib/db';
import { generateTokens } from '../../../../lib/auth';
import { logAudit, sanitizeString } from '../../../../lib/security';
import { seedTenantData } from '../../../../lib/seeder';
import { serialize } from 'cookie';
import bcrypt from 'bcryptjs';

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, name } = body;

    if (!email || !name) {
      return NextResponse.json({ error: 'Missing OAuth parameters' }, { status: 400 });
    }

    const sanitizedEmail = email.toLowerCase();
    const sanitizedName = sanitizeString(name);

    let user = await prisma.user.findUnique({
      where: { email: sanitizedEmail },
      include: { tenant: true }
    });

    // If user doesn't exist, automatically provision a new Tenant and User
    if (!user) {
      const tenantName = `${sanitizedName}'s Business`;
      
      const { tenant, newUser } = await prisma.$transaction(async (tx) => {
        const tenant = await tx.tenant.create({
          data: {
            name: tenantName,
            industry: 'General Services',
            tone: 'professional'
          }
        });

        // Set a random password hash for social accounts (cannot login via standard credentials unless reset)
        const passwordHash = await bcrypt.hash(Math.random().toString(36), 10);

        const newUser = await tx.user.create({
          data: {
            email: sanitizedEmail,
            passwordHash,
            name: sanitizedName,
            role: 'ADMIN',
            tenantId: tenant.id
          }
        });

        // Auto-seed the workspace data for the new tenant
        await seedTenantData(tx, tenant.id);

        return { tenant, newUser };
      });

      user = { ...newUser, tenant };
      
      await logAudit({
        tenantId: tenant.id,
        userId: user.id,
        action: 'TENANT_ONBOARDED',
        details: `Tenant "${tenant.name}" provisioned via Google OAuth PKCE simulation.`,
        req
      });
    }

    const { accessToken, refreshToken } = await generateTokens(user);

    const cookie = serialize('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60,
      path: '/'
    });

    await logAudit({
      tenantId: user.tenantId,
      userId: user.id,
      action: 'USER_LOGIN',
      details: `User ${user.email} logged in via Google OAuth PKCE.`,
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
        tenantName: user.tenant.name
      }
    });

    response.headers.set('Set-Cookie', cookie);
    return response;
  } catch (error) {
    console.error('Google login simulation failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
