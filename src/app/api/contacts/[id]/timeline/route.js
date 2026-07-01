export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { authenticate } from '../../../../../lib/auth';
import prisma from '../../../../../lib/db';
import { sanitizeString, logAudit } from '../../../../../lib/security';

export async function GET(req, { params }) {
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

    const timelineItems = await prisma.communicationTimelineItem.findMany({
      where: { contactId: id, tenantId: authUser.tenantId },
      orderBy: { timestamp: 'desc' }
    });

    return NextResponse.json({ success: true, timelineItems });
  } catch (error) {
    console.error('Fetch timeline failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req, { params }) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json();
    const { type, content, direction } = body;

    if (!type || !content || !direction) {
      return NextResponse.json({ error: 'Missing type, content, or direction' }, { status: 400 });
    }

    const contact = await prisma.contact.findUnique({
      where: { id }
    });

    if (!contact || contact.tenantId !== authUser.tenantId) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
    }

    const sanitizedContent = sanitizeString(content);

    // AI summary and sentiment generator for manual timeline creations
    let aiSummary = direction === 'incoming' ? 'Incoming customer message.' : 'Outgoing message dispatched.';
    let sentiment = 'Neutral';
    let intent = 'Query';
    let nextAction = 'Follow up as requested.';

    const lowercaseContent = sanitizedContent.toLowerCase();
    if (lowercaseContent.includes('buy') || lowercaseContent.includes('quote') || lowercaseContent.includes('price')) {
      intent = 'Buying';
      sentiment = 'Positive';
      nextAction = 'Prepare commercial quote.';
    } else if (lowercaseContent.includes('angry') || lowercaseContent.includes('bad') || lowercaseContent.includes('fail') || lowercaseContent.includes('wait')) {
      sentiment = 'Negative';
      intent = 'Complaint';
      nextAction = 'Escalate to support team immediately.';
    }

    // Save item in timeline
    const timelineItem = await prisma.communicationTimelineItem.create({
      data: {
        contactId: id,
        tenantId: authUser.tenantId,
        type: sanitizeString(type),
        content: sanitizedContent,
        direction: sanitizeString(direction),
        aiSummary,
        sentiment,
        intent,
        nextAction
      }
    });

    // If type is WHATSAPP_OUT, attempt external Meta dispatch
    let apiResult = 'Stored in timeline (external API unconfigured).';
    if (type === 'WHATSAPP_OUT' && process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
      try {
        const resp = await fetch(
          `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              messaging_product: 'whatsapp',
              to: contact.phone,
              type: 'text',
              text: { body: content }
            })
          }
        );
        if (resp.ok) {
          apiResult = 'Message successfully sent via WhatsApp Cloud API.';
        } else {
          apiResult = `WhatsApp API returned error code ${resp.status}.`;
        }
      } catch (e) {
        apiResult = `WhatsApp API request error: ${e.message}`;
      }
    }

    await logAudit({
      tenantId: authUser.tenantId,
      userId: authUser.userId,
      action: type === 'WHATSAPP_OUT' ? 'WHATSAPP_SENT' : 'TIMELINE_LOGGED',
      details: `Documented ${direction} ${type} message. API dispatch result: ${apiResult}`,
      req
    });

    return NextResponse.json({ success: true, timelineItem, apiResult });
  } catch (error) {
    console.error('Create timeline item failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
