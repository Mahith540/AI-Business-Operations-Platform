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

    const opportunities = await prisma.opportunity.findMany({
      where: { tenantId: authUser.tenantId },
      include: {
        contact: {
          select: { name: true, phone: true, email: true }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    return NextResponse.json({ success: true, opportunities });
  } catch (error) {
    console.error('Fetch opportunities failed:', error);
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
    const { title, value, status, contactId, nextBestAction } = body;

    if (!title || value === undefined || !contactId) {
      return NextResponse.json({ error: 'Missing title, value, or contactId' }, { status: 400 });
    }

    // Verify contact belongs to tenant
    const contact = await prisma.contact.findUnique({
      where: { id: contactId }
    });

    if (!contact || contact.tenantId !== authUser.tenantId) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
    }

    const sanitizedTitle = sanitizeString(title);
    const sanitizedAction = nextBestAction ? sanitizeString(nextBestAction) : 'Follow up with lead.';

    const opportunity = await prisma.opportunity.create({
      data: {
        title: sanitizedTitle,
        value: parseFloat(value),
        status: status ? sanitizeString(status) : 'LEAD',
        nextBestAction: sanitizedAction,
        contactId,
        tenantId: authUser.tenantId
      }
    });

    await logAudit({
      tenantId: authUser.tenantId,
      userId: authUser.userId,
      action: 'OPPORTUNITY_CREATED',
      details: `Created opportunity "${opportunity.title}" valued at $${opportunity.value} for contact "${contact.name}"`,
      req
    });

    return NextResponse.json({ success: true, opportunity });
  } catch (error) {
    console.error('Create opportunity failed:', error);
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
    const { id, status, value, nextBestAction } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing opportunity ID' }, { status: 400 });
    }

    const opp = await prisma.opportunity.findUnique({
      where: { id }
    });

    if (!opp || opp.tenantId !== authUser.tenantId) {
      return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 });
    }

    const updateData = {};
    if (status) updateData.status = sanitizeString(status);
    if (value !== undefined) updateData.value = parseFloat(value);
    if (nextBestAction) updateData.nextBestAction = sanitizeString(nextBestAction);

    const updated = await prisma.opportunity.update({
      where: { id },
      data: updateData
    });

    await logAudit({
      tenantId: authUser.tenantId,
      userId: authUser.userId,
      action: 'OPPORTUNITY_UPDATED',
      details: `Updated opportunity "${opp.title}": status=${updated.status}, value=$${updated.value}`,
      req
    });

    return NextResponse.json({ success: true, opportunity: updated });
  } catch (error) {
    console.error('Update opportunity failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
