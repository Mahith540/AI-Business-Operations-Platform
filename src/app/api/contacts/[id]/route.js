export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { authenticate } from '../../../../lib/auth';
import prisma from '../../../../lib/db';
import { sanitizeString, isValidEmail, isValidPhone, logAudit } from '../../../../lib/security';

export async function GET(req, { params }) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;

    const contact = await prisma.contact.findUnique({
      where: { id },
      include: {
        opportunities: true,
        tasks: true
      }
    });

    if (!contact || contact.tenantId !== authUser.tenantId) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, contact });
  } catch (error) {
    console.error('Fetch contact details failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json();
    const { name, email, phone } = body;

    const contact = await prisma.contact.findUnique({
      where: { id }
    });

    if (!contact || contact.tenantId !== authUser.tenantId) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
    }

    const updateData = {};
    if (name) updateData.name = sanitizeString(name);
    if (email) {
      if (!isValidEmail(email)) {
        return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
      }
      updateData.email = email.toLowerCase();
    }
    if (phone) {
      if (!isValidPhone(phone)) {
        return NextResponse.json({ error: 'Invalid phone format' }, { status: 400 });
      }
      updateData.phone = sanitizeString(phone);
    }

    const updatedContact = await prisma.contact.update({
      where: { id },
      data: updateData
    });

    await logAudit({
      tenantId: authUser.tenantId,
      userId: authUser.userId,
      action: 'CONTACT_UPDATED',
      details: `Updated contact: "${updatedContact.name}"`,
      req
    });

    return NextResponse.json({ success: true, contact: updatedContact });
  } catch (error) {
    console.error('Update contact failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;

    const contact = await prisma.contact.findUnique({
      where: { id }
    });

    if (!contact || contact.tenantId !== authUser.tenantId) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
    }

    await prisma.contact.delete({
      where: { id }
    });

    await logAudit({
      tenantId: authUser.tenantId,
      userId: authUser.userId,
      action: 'CONTACT_DELETED',
      details: `Deleted contact: "${contact.name}"`,
      req
    });

    return NextResponse.json({ success: true, message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Delete contact failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
