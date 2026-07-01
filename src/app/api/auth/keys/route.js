export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { authenticate } from '../../../../lib/auth';
import prisma from '../../../../lib/db';
import { logAudit } from '../../../../lib/security';

export async function GET(req) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const keys = await prisma.aPIKey.findMany({
      where: { tenantId: authUser.tenantId },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ success: true, keys });
  } catch (error) {
    console.error('Fetch API keys failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, key } = await req.json();
    if (!name || !key) {
      return NextResponse.json({ error: 'Missing name or key payload parameters' }, { status: 400 });
    }

    const apiKey = await prisma.aPIKey.create({
      data: {
        name,
        key,
        tenantId: authUser.tenantId
      }
    });

    await logAudit({
      tenantId: authUser.tenantId,
      userId: authUser.userId,
      action: 'API_KEY_REGISTERED',
      details: `Registered API Key: "${name}"`
    });

    return NextResponse.json({ success: true, apiKey });
  } catch (error) {
    console.error('Register API key failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
