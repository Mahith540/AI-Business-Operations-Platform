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

    const tasks = await prisma.task.findMany({
      where: { tenantId: authUser.tenantId },
      include: {
        contact: {
          select: { name: true }
        }
      },
      orderBy: { dueDate: 'asc' }
    });

    return NextResponse.json({ success: true, tasks });
  } catch (error) {
    console.error('Fetch tasks failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, dueDate, contactId, priority } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const sanitizedTitle = sanitizeString(title);
    const sanitizedDesc = description ? sanitizeString(description) : null;
    const sanitizedPriority = priority ? sanitizeString(priority) : 'MEDIUM';

    const task = await prisma.task.create({
      data: {
        title: sanitizedTitle,
        description: sanitizedDesc,
        dueDate: dueDate ? new Date(dueDate) : null,
        contactId: contactId || null,
        priority: sanitizedPriority,
        tenantId: authUser.tenantId
      }
    });

    await logAudit({
      tenantId: authUser.tenantId,
      userId: authUser.userId,
      action: 'TASK_CREATED',
      details: `Created task "${task.title}" with priority ${sanitizedPriority}`,
      req
    });

    return NextResponse.json({ success: true, task });
  } catch (error) {
    console.error('Create task failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { id, status, priority, title, description, dueDate } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
    }

    const task = await prisma.task.findUnique({
      where: { id }
    });

    if (!task || task.tenantId !== authUser.tenantId) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const updateData = {};
    if (status) updateData.status = sanitizeString(status);
    if (priority) updateData.priority = sanitizeString(priority);
    if (title) updateData.title = sanitizeString(title);
    if (description) updateData.description = sanitizeString(description);
    if (dueDate) updateData.dueDate = new Date(dueDate);

    const updated = await prisma.task.update({
      where: { id },
      data: updateData
    });

    await logAudit({
      tenantId: authUser.tenantId,
      userId: authUser.userId,
      action: 'TASK_UPDATED',
      details: `Updated task "${task.title}" properties`,
      req
    });

    return NextResponse.json({ success: true, task: updated });
  } catch (error) {
    console.error('Update task failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
