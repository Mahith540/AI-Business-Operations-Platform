export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { authenticate } from '../../../lib/auth';
import prisma from '../../../lib/db';

export async function GET(req) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: authUser.userId },
      include: { tenant: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        tenantName: user.tenant.name,
        tenant: {
          id: user.tenant.id,
          name: user.tenant.name,
          industry: user.tenant.industry,
          tone: user.tenant.tone
        }
      }
    });
  } catch (error) {
    console.error('Fetch user failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
