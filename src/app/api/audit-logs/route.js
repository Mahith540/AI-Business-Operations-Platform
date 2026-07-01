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

    const logs = await prisma.auditLog.findMany({
      where: { tenantId: authUser.tenantId },
      include: {
        user: {
          select: { name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    return NextResponse.json({
      success: true,
      logs: logs.map(l => ({
        id: l.id,
        action: l.action,
        details: l.details,
        ipAddress: l.ipAddress || '127.0.0.1',
        createdAt: l.createdAt,
        userName: l.user?.name || 'System',
        userEmail: l.user?.email || 'system@darexai.com'
      }))
    });
  } catch (error) {
    console.error('Fetch audit logs failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
