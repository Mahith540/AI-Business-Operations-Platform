export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { authenticate } from '../../../../lib/auth';
import prisma from '../../../../lib/db';

export async function GET(req) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sessions = await prisma.chatSession.findMany({
      where: { tenantId: authUser.tenantId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    return NextResponse.json({ success: true, sessions });
  } catch (error) {
    console.error('Fetch chat sessions failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
