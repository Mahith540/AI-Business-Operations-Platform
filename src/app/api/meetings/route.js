export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { authenticate } from '../../../lib/auth';
import prisma from '../../../lib/db';
import { sanitizeString, logAudit } from '../../../lib/security';

export async function GET(req) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tenantId } = authUser;

    const meetings = await prisma.meeting.findMany({
      where: { tenantId },
      include: {
        contact: {
          select: { name: true, email: true }
        }
      },
      orderBy: { startTime: 'asc' }
    });

    return NextResponse.json({ success: true, meetings });
  } catch (error) {
    console.error('Fetch meetings failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tenantId, userId } = authUser;
    const body = await req.json();
    const { title, description, startTime, endTime, contactId } = body;

    if (!title || !startTime || !endTime) {
      return NextResponse.json({ error: 'Title, start time, and end time are required' }, { status: 400 });
    }

    const meeting = await prisma.meeting.create({
      data: {
        title: sanitizeString(title),
        description: description ? sanitizeString(description) : null,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        contactId: contactId || null,
        tenantId
      }
    });

    await logAudit({
      tenantId,
      userId,
      action: 'MEETING_SCHEDULED',
      details: `Scheduled meeting: "${meeting.title}"`,
      req
    });

    return NextResponse.json({ success: true, meeting });
  } catch (error) {
    console.error('Create meeting failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
