export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { authenticate } from '../../../lib/auth';
import prisma from '../../../lib/db';
import { sanitizeString, isValidEmail, isValidPhone, logAudit } from '../../../lib/security';

export async function GET(req) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tenantId } = authUser;

    const [contacts, companies, leads, opportunities] = await Promise.all([
      prisma.contact.findMany({
        where: { tenantId },
        include: { company: true },
        orderBy: { name: 'asc' }
      }),
      prisma.company.findMany({
        where: { tenantId },
        orderBy: { name: 'asc' }
      }),
      prisma.lead.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.opportunity.findMany({
        where: { tenantId },
        include: { contact: true }
      })
    ]);

    return NextResponse.json({
      success: true,
      contacts: contacts.map(c => ({
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        companyName: c.company?.name || 'Individual'
      })),
      companies: companies.map(cp => ({
        id: cp.id,
        name: cp.name,
        domain: cp.domain,
        industry: cp.industry
      })),
      leads: leads.map(l => ({
        id: l.id,
        name: l.name,
        email: l.email,
        phone: l.phone,
        status: l.status,
        source: l.source
      })),
      opportunities: opportunities.map(o => ({
        id: o.id,
        title: o.title,
        value: o.value,
        status: o.status,
        contactName: o.contact?.name || 'Unknown',
        contactId: o.contactId
      }))
    });
  } catch (error) {
    console.error('Fetch contacts failed:', error);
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
    const { name, email, phone, companyId } = body;

    if (!name || !email || !phone) {
      return NextResponse.json({ error: 'Missing name, email, or phone' }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }

    if (!isValidPhone(phone)) {
      return NextResponse.json({ error: 'Invalid phone format' }, { status: 400 });
    }

    const sanitizedName = sanitizeString(name);
    const sanitizedEmail = email.toLowerCase();
    const sanitizedPhone = sanitizeString(phone);

    const contact = await prisma.contact.create({
      data: {
        name: sanitizedName,
        email: sanitizedEmail,
        phone: sanitizedPhone,
        companyId: companyId || null,
        tenantId: authUser.tenantId
      }
    });

    await logAudit({
      tenantId: authUser.tenantId,
      userId: authUser.userId,
      action: 'CONTACT_CREATED',
      details: `Created contact: "${contact.name}" (${contact.phone})`
    });

    return NextResponse.json({ success: true, contact });
  } catch (error) {
    console.error('Create contact failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
