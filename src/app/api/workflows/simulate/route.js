export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { authenticate } from '../../../../lib/auth';
import prisma from '../../../../lib/db';
import { logAudit, sanitizeString } from '../../../../lib/security';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

export async function POST(req) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tenantId, userId } = authUser;
    const body = await req.json();
    const { contactId, message } = body;

    if (!contactId || !message) {
      return NextResponse.json({ error: 'Missing contactId or message' }, { status: 400 });
    }

    const contact = await prisma.contact.findFirst({
      where: { id: contactId, tenantId }
    });

    if (!contact) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
    }

    const steps = [];
    const addStep = (name, status, details) => {
      steps.push({
        name,
        status,
        details: sanitizeString(details),
        timestamp: new Date().toISOString()
      });
    };

    // ── STEP 1: Intake ──
    addStep('Lead Intake', 'completed', `Received message from lead ${contact.name}: "${message.substring(0, 50)}..."`);
    await logAudit({
      tenantId,
      userId,
      action: 'WORKFLOW_LEAD_INTAKE',
      details: `Intake message from ${contact.name}: "${message}"`,
      req
    });

    // Save intake message in communication timeline
    await prisma.communicationTimelineItem.create({
      data: {
        contactId: contact.id,
        tenantId,
        type: 'WHATSAPP_IN',
        content: message,
        direction: 'incoming',
        aiSummary: 'Incoming lead interest query via workflow simulation.',
        sentiment: 'Neutral',
        intent: 'Query'
      }
    });

    // ── STEP 2: AI Qualification ──
    let score = 0;
    let sentiment = 'Neutral';
    let intent = 'Query';
    let reason = '';

    if (genAI) {
      try {
        const model = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          generationConfig: { responseMimeType: "application/json" }
        });

        const prompt = `Analyze this message from a business lead: "${message}"
        
        Respond with a JSON object containing:
        {
          "score": number (0 to 100 representing interest level and purchase likelihood),
          "sentiment": string ("Positive" | "Neutral" | "Negative"),
          "intent": string ("Buying" | "Query" | "Complaint" | "Support"),
          "reason": string (short description of why you scored it this way)
        }`;

        const response = await model.generateContent(prompt);
        const resJSON = JSON.parse(response.response.text());
        score = resJSON.score || 0;
        sentiment = resJSON.sentiment || 'Neutral';
        intent = resJSON.intent || 'Query';
        reason = resJSON.reason || 'AI Evaluated';
      } catch (e) {
        console.error('Gemini qualification failed, falling back to heuristics:', e);
      }
    }

    // Heuristics Fallback (if no API key or failed)
    if (score === 0) {
      const lowercaseMsg = message.toLowerCase();
      let matches = 0;
      
      const keywords = [
        { word: 'interested', weight: 20 },
        { word: 'pricing', weight: 15 },
        { word: 'buy', weight: 25 },
        { word: 'quote', weight: 15 },
        { word: 'demo', weight: 15 },
        { word: 'urgently', weight: 20 },
        { word: 'cost', weight: 10 },
        { word: 'budget', weight: 10 },
        { word: 'need', weight: 10 }
      ];

      keywords.forEach(kw => {
        if (lowercaseMsg.includes(kw.word)) {
          score += kw.weight;
          matches++;
        }
      });

      score = Math.min(score, 100);
      sentiment = matches > 2 ? 'Positive' : 'Neutral';
      intent = lowercaseMsg.includes('buy') || lowercaseMsg.includes('quote') ? 'Buying' : 'Query';
      reason = `Heuristics matching: identified ${matches} business intent keywords.`;
    }

    addStep('AI Qualification', 'completed', `AI scored lead interest at ${score}/100. Sentiment: ${sentiment}, Intent: ${intent}. Reason: ${reason}`);
    await logAudit({
      tenantId,
      userId,
      action: 'WORKFLOW_LEAD_QUALIFIED',
      details: `AI Qualification complete for ${contact.name}: Score=${score}/100, Intent=${intent}`,
      req
    });

    // ── STEP 3: Score check and automation actions ──
    const isQualified = score >= 80;
    let autoReply = '';
    let taskCreated = null;

    if (isQualified) {
      addStep('Score Threshold Check', 'completed', `Interest score (${score}) meets minimum threshold (80). Executing auto-replies.`);

      // ── STEP 4: Send Outbound Reply ──
      const tenantInfo = await prisma.tenant.findUnique({ where: { id: tenantId } });
      const businessName = tenantInfo?.name || 'our company';

      if (tenantInfo?.tone === 'friendly') {
        autoReply = `Hey ${contact.name}! Thanks so much for reaching out! We would absolutely love to help you. We are pulling together pricing details and can schedule a demo. Does tomorrow at 10 AM work for you? 😊`;
      } else {
        autoReply = `Dear ${contact.name}, thank you for contacting ${businessName}. We appreciate your interest. A custom quote has been requested. We would like to schedule a brief demonstration to align on requirements. Please let us know your availability.`;
      }

      await prisma.communicationTimelineItem.create({
        data: {
          contactId: contact.id,
          tenantId,
          type: 'WHATSAPP_OUT',
          content: autoReply,
          direction: 'outgoing',
          aiSummary: 'Auto-reply dispatched to qualified lead.',
          sentiment: 'Neutral',
          intent: 'Support'
        }
      });

      addStep('Send WhatsApp', 'completed', `Auto-dispatched follow-up reply: "${autoReply.substring(0, 40)}..."`);
      await logAudit({
        tenantId,
        userId,
        action: 'WORKFLOW_WHATSAPP_DISPATCHED',
        details: `Dispatched auto-reply to ${contact.name}`,
        req
      });

      // ── STEP 5: Create Reminder Task ──
      const task = await prisma.task.create({
        data: {
          title: `Qualify Lead: ${contact.name}`,
          description: `Follow up with ${contact.name} regarding auto-reply request. Lead score: ${score}/100. Message content: "${message}"`,
          dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // tomorrow
          contactId: contact.id,
          tenantId
        }
      });

      taskCreated = { id: task.id, title: task.title };
      addStep('Create Follow-up Task', 'completed', `Created follow-up reminder task: "${task.title}"`);
      await logAudit({
        tenantId,
        userId,
        action: 'WORKFLOW_TASK_CREATED',
        details: `Created automation task: "${task.title}"`,
        req
      });

    } else {
      addStep('Score Threshold Check', 'completed', `Interest score (${score}) is below threshold (80). Storing lead for passive nurturing.`);
      addStep('Send WhatsApp', 'pending', 'Bypassed auto-reply (unqualified)');
      addStep('Create Follow-up Task', 'pending', 'Bypassed task creation (unqualified)');
    }

    // ── STEP 6: Final Log ──
    addStep('Record Audit Log', 'completed', 'Workflow automation logged in compliance ledger.');
    await logAudit({
      tenantId,
      userId,
      action: 'WORKFLOW_COMPLETED',
      details: `Completed lead workflow for ${contact.name}. Qualified=${isQualified}`,
      req
    });

    return NextResponse.json({
      success: true,
      score,
      isQualified,
      autoReply,
      taskCreated,
      steps
    });
  } catch (error) {
    console.error('Workflow simulator failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
