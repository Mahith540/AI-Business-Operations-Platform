export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '../../../../lib/db';
import { sanitizeString } from '../../../../lib/security';

// GET verification for Meta Webhook
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get('hub.mode');
    const token = searchParams.get('hub.verify_token');
    const challenge = searchParams.get('hub.challenge');

    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'darexai-webhook-verify';

    if (mode && token) {
      if (mode === 'subscribe' && token === verifyToken) {
        console.log('Webhook verified successfully!');
        return new Response(challenge, { status: 200 });
      } else {
        return new Response('Forbidden', { status: 403 });
      }
    }
    return new Response('Bad Request', { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST processing for incoming messages
export async function POST(req) {
  try {
    const body = await req.json();

    // Standard Meta WhatsApp Webhook check
    if (body.object === 'whatsapp_business_account' && body.entry) {
      for (const entry of body.entry) {
        if (!entry.changes) continue;
        for (const change of entry.changes) {
          if (change.value && change.value.messages) {
            const messageVal = change.value.messages[0];
            const phone = '+' + messageVal.from;
            const text = messageVal.text?.body || '';

            // Find contact globally or in default tenant
            const contact = await prisma.contact.findFirst({
              where: { phone }
            });

            if (contact) {
              // Store incoming message in timeline
              await prisma.communicationTimelineItem.create({
                data: {
                  contactId: contact.id,
                  tenantId: contact.tenantId,
                  type: 'WHATSAPP_IN',
                  content: sanitizeString(text),
                  direction: 'incoming',
                  aiSummary: 'Incoming WhatsApp message from webhook.',
                  sentiment: 'Neutral',
                  intent: 'Query'
                }
              });
            }
          }
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
