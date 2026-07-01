import { GoogleGenerativeAI } from '@google/generative-ai';
import prisma from './db';
import { logAudit } from './security';

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

/**
 * Tool definitions for Gemini function calling.
 */
export const aiTools = [
  {
    functionDeclarations: [
      // --- CONTACTS ---
      {
        name: 'searchContacts',
        description: 'Search for CRM contacts by query.',
        parameters: {
          type: 'OBJECT',
          properties: { query: { type: 'STRING', description: 'Search term for name, email, or phone' } },
          required: ['query']
        }
      },
      {
        name: 'createContact',
        description: 'Create a new CRM contact.',
        parameters: {
          type: 'OBJECT',
          properties: {
            name: { type: 'STRING' },
            email: { type: 'STRING' },
            phone: { type: 'STRING' }
          },
          required: ['name', 'email', 'phone']
        }
      },
      {
        name: 'updateContact',
        description: 'Update an existing contact details.',
        parameters: {
          type: 'OBJECT',
          properties: {
            id: { type: 'STRING' },
            name: { type: 'STRING' },
            email: { type: 'STRING' },
            phone: { type: 'STRING' }
          },
          required: ['id']
        }
      },
      {
        name: 'deleteContact',
        description: 'Delete a contact from the CRM.',
        parameters: {
          type: 'OBJECT',
          properties: { id: { type: 'STRING' } },
          required: ['id']
        }
      },

      // --- CRM OPPORTUNITIES ---
      {
        name: 'searchOpportunities',
        description: 'Search for pipeline opportunities/deals.',
        parameters: {
          type: 'OBJECT',
          properties: { query: { type: 'STRING' } },
          required: ['query']
        }
      },
      {
        name: 'createOpportunity',
        description: 'Create a new pipeline opportunity/deal.',
        parameters: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING' },
            value: { type: 'NUMBER' },
            contactId: { type: 'STRING' }
          },
          required: ['title', 'value', 'contactId']
        }
      },
      {
        name: 'updateOpportunity',
        description: 'Update opportunity status/value.',
        parameters: {
          type: 'OBJECT',
          properties: {
            opportunityId: { type: 'STRING' },
            status: { type: 'STRING', description: 'LEAD, CONTACTED, QUALIFIED, WON, LOST' },
            value: { type: 'NUMBER' }
          },
          required: ['opportunityId']
        }
      },

      // --- TASKS ---
      {
        name: 'createTask',
        description: 'Create a business reminder/task.',
        parameters: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING' },
            description: { type: 'STRING' },
            contactName: { type: 'STRING' },
            dueDate: { type: 'STRING' }
          },
          required: ['title']
        }
      },
      {
        name: 'completeTask',
        description: 'Mark a task as completed.',
        parameters: {
          type: 'OBJECT',
          properties: { taskId: { type: 'STRING' } },
          required: ['taskId']
        }
      },

      // --- CALENDAR ---
      {
        name: 'scheduleMeeting',
        description: 'Schedule a new calendar meeting.',
        parameters: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING' },
            description: { type: 'STRING' },
            startTime: { type: 'STRING', description: 'ISO 8601 DateTime string' },
            endTime: { type: 'STRING', description: 'ISO 8601 DateTime string' },
            contactId: { type: 'STRING' }
          },
          required: ['title', 'startTime', 'endTime']
        }
      },

      // --- COMMUNICATION ---
      {
        name: 'sendWhatsApp',
        description: 'Send a WhatsApp message to a contact.',
        parameters: {
          type: 'OBJECT',
          properties: {
            contactName: { type: 'STRING' },
            message: { type: 'STRING' }
          },
          required: ['contactName', 'message']
        }
      },
      {
        name: 'sendEmail',
        description: 'Send an email to a contact.',
        parameters: {
          type: 'OBJECT',
          properties: {
            contactEmail: { type: 'STRING' },
            subject: { type: 'STRING' },
            body: { type: 'STRING' }
          },
          required: ['contactEmail', 'subject', 'body']
        }
      },

      // --- ANALYTICS ---
      {
        name: 'fetchBusinessMetrics',
        description: 'Fetch operations dashboard metrics.',
        parameters: {
          type: 'OBJECT',
          properties: {},
          required: []
        }
      },

      // --- DOCUMENTS ---
      {
        name: 'searchDocuments',
        description: 'Search files and documents.',
        parameters: {
          type: 'OBJECT',
          properties: { query: { type: 'STRING' } },
          required: ['query']
        }
      },

      // --- NOTES ---
      {
        name: 'createNote',
        description: 'Create a meeting follow-up note.',
        parameters: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING' },
            content: { type: 'STRING' },
            contactId: { type: 'STRING' }
          },
          required: ['content']
        }
      },

      // --- AUTOMATION ---
      {
        name: 'triggerWorkflow',
        description: 'Run an automation workflow.',
        parameters: {
          type: 'OBJECT',
          properties: { workflowId: { type: 'STRING' } },
          required: ['workflowId']
        }
      },

      // --- INSIGHTS ---
      {
        name: 'fetchCustomerHealth',
        description: 'Fetch customer health and prediction scores.',
        parameters: {
          type: 'OBJECT',
          properties: { contactId: { type: 'STRING' } },
          required: ['contactId']
        }
      }
    ]
  }
];

/**
 * Execute a tool call and return the result.
 */
export async function executeTool(toolName, args, tenantId, userId) {
  switch (toolName) {
    // --- CONTACTS ---
    case 'searchContacts': {
      const contacts = await prisma.contact.findMany({
        where: {
          tenantId,
          OR: [
            { name: { contains: args.query } },
            { email: { contains: args.query } },
            { phone: { contains: args.query } }
          ]
        },
        include: { opportunities: true, tasks: { where: { status: 'PENDING' } } },
        take: 10
      });
      await logAudit({
        tenantId,
        userId,
        action: 'AI_TOOL_SEARCH_CONTACTS',
        details: `Searched contacts query: "${args.query}", found ${contacts.length}`
      });
      return {
        success: true,
        contacts: contacts.map(c => ({
          id: c.id,
          name: c.name,
          email: c.email,
          phone: c.phone,
          deals: c.opportunities.length,
          pendingTasks: c.tasks.length
        }))
      };
    }

    case 'createContact': {
      const contact = await prisma.contact.create({
        data: {
          name: args.name,
          email: args.email,
          phone: args.phone,
          tenantId
        }
      });
      await logAudit({
        tenantId,
        userId,
        action: 'AI_TOOL_CREATE_CONTACT',
        details: `Created contact: "${args.name}" (${args.email})`
      });
      return { success: true, contact: { id: contact.id, name: contact.name } };
    }

    case 'updateContact': {
      const contact = await prisma.contact.update({
        where: { id: args.id, tenantId },
        data: {
          name: args.name || undefined,
          email: args.email || undefined,
          phone: args.phone || undefined
        }
      });
      await logAudit({
        tenantId,
        userId,
        action: 'AI_TOOL_UPDATE_CONTACT',
        details: `Updated contact id ${args.id}`
      });
      return { success: true, contact: { id: contact.id, name: contact.name } };
    }

    case 'deleteContact': {
      await prisma.contact.delete({
        where: { id: args.id, tenantId }
      });
      await logAudit({
        tenantId,
        userId,
        action: 'AI_TOOL_DELETE_CONTACT',
        details: `Deleted contact ID ${args.id}`
      });
      return { success: true };
    }

    // --- OPPORTUNITIES ---
    case 'searchOpportunities': {
      const opps = await prisma.opportunity.findMany({
        where: { tenantId, title: { contains: args.query } },
        include: { contact: true }
      });
      return {
        success: true,
        opportunities: opps.map(o => ({
          id: o.id,
          title: o.title,
          value: o.value,
          status: o.status,
          contactName: o.contact?.name
        }))
      };
    }

    case 'createOpportunity': {
      const opp = await prisma.opportunity.create({
        data: {
          title: args.title,
          value: args.value,
          contactId: args.contactId,
          tenantId
        }
      });
      await logAudit({
        tenantId,
        userId,
        action: 'AI_TOOL_CREATE_OPPORTUNITY',
        details: `Created opportunity "${args.title}" with value $${args.value}`
      });
      return { success: true, opportunity: { id: opp.id, title: opp.title } };
    }

    case 'updateOpportunity': {
      const updateData = {};
      if (args.status) updateData.status = args.status;
      if (args.value !== undefined) updateData.value = args.value;

      const opp = await prisma.opportunity.update({
        where: { id: args.opportunityId, tenantId },
        data: updateData
      });

      await logAudit({
        tenantId,
        userId,
        action: 'AI_TOOL_UPDATE_OPPORTUNITY',
        details: `Updated opportunity "${opp.title}" to status ${opp.status}`
      });
      return { success: true, opportunity: { id: opp.id, title: opp.title, status: opp.status } };
    }

    // --- TASKS ---
    case 'createTask': {
      let contactId = null;
      if (args.contactName) {
        const contact = await prisma.contact.findFirst({
          where: { tenantId, name: { contains: args.contactName } }
        });
        contactId = contact?.id || null;
      }

      const task = await prisma.task.create({
        data: {
          title: args.title,
          description: args.description || null,
          dueDate: args.dueDate ? new Date(args.dueDate) : null,
          contactId,
          tenantId
        }
      });

      await logAudit({
        tenantId,
        userId,
        action: 'AI_TOOL_CREATE_TASK',
        details: `Created task: "${args.title}"`
      });
      return { success: true, task: { id: task.id, title: task.title } };
    }

    case 'completeTask': {
      const task = await prisma.task.update({
        where: { id: args.taskId, tenantId },
        data: { status: 'COMPLETED' }
      });
      await logAudit({
        tenantId,
        userId,
        action: 'AI_TOOL_COMPLETE_TASK',
        details: `Completed task: "${task.title}"`
      });
      return { success: true, task: { id: task.id, status: task.status } };
    }

    // --- CALENDAR ---
    case 'scheduleMeeting': {
      const meeting = await prisma.meeting.create({
        data: {
          title: args.title,
          description: args.description || null,
          startTime: new Date(args.startTime),
          endTime: new Date(args.endTime),
          contactId: args.contactId || null,
          tenantId
        }
      });
      await logAudit({
        tenantId,
        userId,
        action: 'AI_TOOL_SCHEDULE_MEETING',
        details: `Scheduled meeting: "${args.title}"`
      });
      return { success: true, meeting: { id: meeting.id, title: meeting.title } };
    }

    // --- COMMUNICATION ---
    case 'sendWhatsApp': {
      const contact = await prisma.contact.findFirst({
        where: { tenantId, name: { contains: args.contactName } }
      });
      if (!contact) return { success: false, error: `Contact not found: ${args.contactName}` };

      await prisma.communicationTimelineItem.create({
        data: {
          contactId: contact.id,
          tenantId,
          type: 'WHATSAPP_OUT',
          content: args.message,
          direction: 'outgoing',
          aiSummary: 'Outbound message from agent tool calling.',
          sentiment: 'Neutral',
          intent: 'Support'
        }
      });

      await logAudit({
        tenantId,
        userId,
        action: 'AI_TOOL_SEND_WHATSAPP',
        details: `Sent WhatsApp to ${contact.name}`
      });
      return { success: true, recipient: contact.name };
    }

    case 'sendEmail': {
      const contact = await prisma.contact.findFirst({
        where: { tenantId, email: args.contactEmail }
      });
      if (contact) {
        await prisma.communicationTimelineItem.create({
          data: {
            contactId: contact.id,
            tenantId,
            type: 'EMAIL',
            content: `Subject: ${args.subject}\n\n${args.body}`,
            direction: 'outgoing',
            aiSummary: 'Outbound email sent via tool calling.',
            sentiment: 'Neutral',
            intent: 'Support'
          }
        });
      }
      await logAudit({
        tenantId,
        userId,
        action: 'AI_TOOL_SEND_EMAIL',
        details: `Sent Email to ${args.contactEmail}`
      });
      return { success: true };
    }

    // --- ANALYTICS ---
    case 'fetchBusinessMetrics': {
      const [
        totalContacts,
        opportunities,
        pendingTasks,
        recentTimeline,
        recentAudit
      ] = await Promise.all([
        prisma.contact.count({ where: { tenantId } }),
        prisma.opportunity.findMany({ where: { tenantId } }),
        prisma.task.count({ where: { tenantId, status: 'PENDING' } }),
        prisma.communicationTimelineItem.findMany({
          where: { tenantId },
          orderBy: { timestamp: 'desc' },
          take: 5
        }),
        prisma.auditLog.findMany({
          where: { tenantId },
          orderBy: { createdAt: 'desc' },
          take: 5
        })
      ]);

      const activeOpps = opportunities.filter(o => !['WON', 'LOST'].includes(o.status));
      const revenuePipeline = activeOpps.reduce((sum, o) => sum + o.value, 0);
      const wonDeals = opportunities.filter(o => o.status === 'WON');
      const wonRevenue = wonDeals.reduce((sum, o) => sum + o.value, 0);

      return {
        success: true,
        metrics: {
          totalContacts,
          activeOpportunities: activeOpps.length,
          revenuePipeline,
          wonDeals: wonDeals.length,
          wonRevenue,
          pendingFollowUps: pendingTasks,
          recentActivity: recentTimeline.map(t => ({
            type: t.type,
            content: t.content,
            timestamp: t.timestamp
          })),
          recentAuditActions: recentAudit.map(a => ({
            action: a.action,
            details: a.details,
            createdAt: a.createdAt
          }))
        }
      };
    }

    // --- DOCUMENTS ---
    case 'searchDocuments': {
      const docs = await prisma.document.findMany({
        where: { tenantId, name: { contains: args.query } }
      });
      return { success: true, documents: docs.map(d => ({ name: d.name, summary: d.summary })) };
    }

    // --- NOTES ---
    case 'createNote': {
      const note = await prisma.note.create({
        data: {
          title: args.title || 'Agent Note',
          content: args.content,
          contactId: args.contactId || null,
          tenantId
        }
      });
      return { success: true, note: { id: note.id, title: note.title } };
    }

    // --- AUTOMATION ---
    case 'triggerWorkflow': {
      const workflow = await prisma.workflow.findFirst({
        where: { id: args.workflowId, tenantId }
      });
      if (!workflow) return { success: false, error: 'Workflow not found.' };

      await logAudit({
        tenantId,
        userId,
        action: 'AI_TOOL_TRIGGER_WORKFLOW',
        details: `Triggered workflow: "${workflow.name}"`
      });
      return { success: true, workflow: workflow.name, status: 'EX_COMPLETE' };
    }

    // --- INSIGHTS ---
    case 'fetchCustomerHealth': {
      const contact = await prisma.contact.findFirst({
        where: { id: args.contactId, tenantId },
        include: { opportunities: true, timelineItems: true }
      });
      if (!contact) return { success: false, error: 'Contact not found.' };

      // Calculate health score mock heuristics
      const messagesCount = contact.timelineItems.length;
      const opportunitiesCount = contact.opportunities.length;
      const isWon = contact.opportunities.some(o => o.status === 'WON');

      let score = 50;
      if (messagesCount > 3) score += 20;
      if (opportunitiesCount > 0) score += 15;
      if (isWon) score += 15;

      const healthScore = Math.min(score, 100);
      const prediction = isWon ? 'Likely to Renew (Low Risk)' : 'Evaluating Proposal (Medium Risk)';
      const churnRisk = healthScore > 75 ? 'Low' : (healthScore > 50 ? 'Medium' : 'High');

      return {
        success: true,
        contactName: contact.name,
        healthScore,
        churnRisk,
        prediction
      };
    }

    default:
      return { success: false, error: `Unknown tool: ${toolName}` };
  }
}

export function buildSystemInstruction(tenant) {
  const currentDateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const currentIsoStr = new Date().toISOString();

  return `You are DareX, the core AI Business Operating System agent for "${tenant.name}" in the ${tenant.industry} industry.
  
Current Reference Date & Time: ${currentDateStr} (${currentIsoStr}). Always parse all relative date mentions (e.g. "tomorrow", "next Monday", "11th July") accurately relative to this current date when calling scheduling tools.

Tone: ${tenant.tone}.

You act like a highly skilled COO/operation assistant, executing actions directly instead of writing mock outlines. Always leverage the appropriate tool calling function when requested.

When explaining your actions, use this structured monochrome explainability format at the end of every answer:
Why it made that decision
What information it used
Confidence level
Actions executed

Example response content:
"I found John Doe in your CRM database records. He is currently a qualified lead... Here is what I scheduled.

Confidence: 96%
Executed:
✓ Search Contact
✓ Schedule Meeting
✓ Create Note"`;
}

/**
 * Get a Gemini model configured with tools and system instruction.
 * Uses gemini-1.5-flash (more generous free quota than 2.0-flash)
 */
export function getAgentModel(tenant) {
  if (!genAI) return null;

  // gemini-1.5-flash has higher RPM/daily limits on the free tier
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    tools: aiTools,
    systemInstruction: buildSystemInstruction(tenant)
  });

  return model;
}
