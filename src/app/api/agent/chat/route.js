import { NextResponse } from 'next/server';
import { authenticate } from '../../../../lib/auth';
import prisma from '../../../../lib/db';
import { getAgentModel, executeTool, buildSystemInstruction } from '../../../../lib/ai';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

export async function POST(req) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { userId, tenantId } = authUser;
    const body = await req.json();
    const { message, sessionId: clientSessionId } = body;

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // 1. Resolve or create ChatSession
    let session;
    if (clientSessionId) {
      session = await prisma.chatSession.findFirst({
        where: { id: clientSessionId, tenantId }
      });
    }

    if (!session) {
      session = await prisma.chatSession.create({
        data: {
          title: message.substring(0, 30) + '...',
          tenantId
        }
      });
    }

    // 2. Fetch history
    const historyMessages = await prisma.chatMessage.findMany({
      where: { sessionId: session.id },
      orderBy: { createdAt: 'asc' }
    });

    // 3. Fetch Tenant info
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId }
    });

    const isApiKeyConfigured = !!process.env.GEMINI_API_KEY;
    const encoder = new TextEncoder();

    const customReadableStream = new ReadableStream({
      async start(controller) {
        const sendEvent = (type, data) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type, ...data })}\n\n`));
        };

        // Save user message immediately
        await prisma.chatMessage.create({
          data: {
            sessionId: session.id,
            role: 'user',
            content: message
          }
        });

        sendEvent('session', { sessionId: session.id });

        if (!isApiKeyConfigured) {
          // ══════════════════════════════════════════════════
          // DYNAMIC MOCK AI MODE (No Gemini API Key)
          // ══════════════════════════════════════════════════
          sendEvent('info', { message: 'Operating in semantic mock mode (no API key detected)' });

          let assistantText = '';
          let explanationText = '';
          const lowercaseMsg = message.toLowerCase();

          // Fetch all contacts for this tenant to match names dynamically
          const allContacts = await prisma.contact.findMany({
            where: { tenantId }
          });

          // Find if any existing contact name is mentioned in the message
          let matchedContact = allContacts.find(c => {
            const firstName = c.name.split(' ')[0].toLowerCase();
            return lowercaseMsg.includes(c.name.toLowerCase()) || lowercaseMsg.includes(firstName);
          });

          // Helper to extract a name dynamically from text if not matched in DB
          const extractNameFromQuery = (text) => {
            const followUpMatch = text.match(/(?:follow up with|follow up|create task for|remind me to follow up with|remind me about|message|whatsapp|send text to|send text|meeting with|schedule meeting with)\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
            if (followUpMatch) {
              return followUpMatch[1].trim();
            }
            
            const words = text.split(' ');
            for (const word of words) {
              const cleaned = word.replace(/[^a-zA-Z]/g, '');
              if (cleaned.length > 2 && /^[A-Z]/.test(cleaned)) {
                const keywords = ['Hello', 'Acme', 'AcmeCorp', 'Acme-Corp', 'Acme_Corp', 'AcmeCorp.', 'Acme_Corp.', 'Check', 'Show', 'Metrics', 'Dashboard', 'Send', 'Create', 'Follow', 'Search', 'Find', 'WhatsApp', 'Task', 'Reminder', 'Schedule', 'Meeting'];
                if (!keywords.includes(cleaned)) {
                  return cleaned;
                }
              }
            }
            return null;
          };

          // 1. WhatsApp / Email Dispatcher
          if (lowercaseMsg.includes('whatsapp') || lowercaseMsg.includes('message') || lowercaseMsg.includes('send text') || lowercaseMsg.includes('email')) {
            let targetContact = matchedContact;
            let msgContent = 'Hello, checking in regarding our CRM proposals.';
            let autoCreated = false;

            const contentMatch = message.match(/(?:saying|content|message|text is|body is)\s*["']?([^"']+)["']?/i);
            if (contentMatch) {
              msgContent = contentMatch[1].trim();
            }

            if (!targetContact) {
              const extractedName = extractNameFromQuery(message);
              if (extractedName) {
                targetContact = await prisma.contact.create({
                  data: {
                    name: extractedName,
                    email: `${extractedName.toLowerCase().replace(/\s+/g, '')}@darexai-demo.com`,
                    phone: '+1555' + Math.floor(1000000 + Math.random() * 9000000),
                    tenantId
                  }
                });
                autoCreated = true;
              }
            }

            if (targetContact) {
              const isEmail = lowercaseMsg.includes('email');
              const toolName = isEmail ? 'sendEmail' : 'sendWhatsApp';
              const args = isEmail 
                ? { contactEmail: targetContact.email, subject: 'Follow-up proposal', body: msgContent }
                : { contactName: targetContact.name, message: msgContent };

              sendEvent('tool', { toolName, args });
              const commRes = await executeTool(toolName, args, tenantId, userId);
              sendEvent('tool_result', { toolName, result: commRes });

              assistantText = `I have sent ${isEmail ? 'an Email' : 'a WhatsApp message'} to **${targetContact.name}**:\n\n` +
                `> "${msgContent}"\n\n` +
                (autoCreated ? `*Note: I automatically provisioned their customer profile.*` : `The outbound logs have been documented in the inbox timeline.`);
              explanationText = `Sent outbound follow-up to "${targetContact.name}". Confidence: 95%`;
            } else {
              assistantText = `I couldn't identify the recipient for the message. Please specify a name, e.g., "Send John a WhatsApp message".`;
              explanationText = `Bypassed communication tool.`;
            }
          }
          // 2. Schedule Calendar Meeting
          else if (lowercaseMsg.includes('meeting') || lowercaseMsg.includes('schedule') || lowercaseMsg.includes('calendar')) {
            let targetContact = matchedContact;
            const title = `AI Alignment with ${targetContact ? targetContact.name : 'Client'}`;
            
            // Dynamic date parser for mock mode
            let targetDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // default to tomorrow
            const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
            let timeString = 'Tomorrow (10:00 AM - 11:00 AM)';
            let parsed = false;

            for (let i = 0; i < months.length; i++) {
              const monthName = months[i];
              const monthRegex = new RegExp(`(\\d+)(?:st|nd|rd|th)?\\s*${monthName}|${monthName}\\s*(\\d+)`, 'i');
              const match = lowercaseMsg.match(monthRegex);
              if (match) {
                const day = parseInt(match[1] || match[2], 10);
                const currentYear = new Date().getFullYear();
                targetDate = new Date(currentYear, i, day, 10, 0, 0);
                timeString = `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${day}, ${currentYear} (10:00 AM - 11:00 AM)`;
                parsed = true;
                break;
              }
            }

            if (!parsed) {
              const dayMatch = lowercaseMsg.match(/on (?:the\s*)?(\d+)(?:st|nd|rd|th)?/i);
              if (dayMatch) {
                const day = parseInt(dayMatch[1], 10);
                const now = new Date();
                targetDate = new Date(now.getFullYear(), now.getMonth(), day, 10, 0, 0);
                const monthName = months[now.getMonth()];
                timeString = `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${day}, ${now.getFullYear()} (10:00 AM - 11:00 AM)`;
              }
            }

            const startTime = targetDate.toISOString();
            const endTime = new Date(targetDate.getTime() + 60 * 60 * 1000).toISOString();

            sendEvent('tool', {
              toolName: 'scheduleMeeting',
              args: { title, startTime, endTime, contactId: targetContact?.id }
            });

            const meetRes = await executeTool('scheduleMeeting', {
              title,
              startTime,
              endTime,
              contactId: targetContact?.id
            }, tenantId, userId);

            sendEvent('tool_result', { toolName: 'scheduleMeeting', result: meetRes });

            assistantText = `I have successfully scheduled a calendar meeting:\n` +
              `- **Meeting Title**: "${title}"\n` +
              `- **Time**: ${timeString}\n\n` +
              (targetContact ? `Linked to contact profile **${targetContact.name}**.` : `Created as unlinked calendar event.`);
            explanationText = `Scheduled calendar event. Confidence: 94%`;
          }
          // 3. Customer Health & Predictions
          else if (lowercaseMsg.includes('health') || lowercaseMsg.includes('prediction') || lowercaseMsg.includes('churn')) {
            let targetContact = matchedContact;
            if (!targetContact && allContacts.length > 0) {
              targetContact = allContacts[0]; // fallback
            }

            if (targetContact) {
              sendEvent('tool', { toolName: 'fetchCustomerHealth', args: { contactId: targetContact.id } });
              const healthRes = await executeTool('fetchCustomerHealth', { contactId: targetContact.id }, tenantId, userId);
              sendEvent('tool_result', { toolName: 'fetchCustomerHealth', result: healthRes });

              assistantText = `Here is the AI Customer Health Report for **${targetContact.name}**:\n` +
                `- **Health Score**: ${healthRes.healthScore}/100\n` +
                `- **Churn Risk Assessment**: **${healthRes.churnRisk}**\n` +
                `- **Opportunity Prediction**: ${healthRes.prediction}`;
              explanationText = `Loaded dynamic client health prediction metrics. Confidence: 92%`;
            } else {
              assistantText = `I couldn't locate any CRM contact to run a health audit on. Please add a contact first.`;
              explanationText = `Bypassed insights tool.`;
            }
          }
          // 4. Create Note / Document Summary
          else if (lowercaseMsg.includes('note') || lowercaseMsg.includes('memo')) {
            let targetContact = matchedContact;
            const content = message.replace(/create note/i, '').replace(/note/i, '').trim() || 'Follow up proposal alignment discussed.';

            sendEvent('tool', {
              toolName: 'createNote',
              args: { title: 'Agent Memo', content, contactId: targetContact?.id }
            });
            const noteRes = await executeTool('createNote', {
              title: 'Agent Memo',
              content,
              contactId: targetContact?.id
            }, tenantId, userId);
            sendEvent('tool_result', { toolName: 'createNote', result: noteRes });

            assistantText = `I have logged a follow-up memo note in the database:\n\n` +
              `> "${content}"\n\n` +
              (targetContact ? `Linked to contact **${targetContact.name}**.` : `Log created.`);
            explanationText = `Saved notes database entry. Confidence: 98%`;
          }
          // 5. Follow up / Create Task
          else if (lowercaseMsg.includes('follow up') || lowercaseMsg.includes('task') || lowercaseMsg.includes('remind')) {
            let targetContact = matchedContact;
            let autoCreated = false;

            if (!targetContact) {
              const extractedName = extractNameFromQuery(message);
              if (extractedName) {
                targetContact = await prisma.contact.create({
                  data: {
                    name: extractedName,
                    email: `${extractedName.toLowerCase().replace(/\s+/g, '')}@darexai-demo.com`,
                    phone: '+1555' + Math.floor(1000000 + Math.random() * 9000000),
                    tenantId
                  }
                });
                autoCreated = true;
              }
            }

            const title = targetContact ? `Follow up with ${targetContact.name}` : `Create follow-up task`;
            const contactNameArg = targetContact ? targetContact.name : null;

            sendEvent('tool', {
              toolName: 'createTask',
              args: {
                title,
                description: `Created follow-up reminder from assistant query: "${message}"`,
                contactName: contactNameArg,
                dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]
              }
            });

            const taskRes = await executeTool('createTask', {
              title,
              description: `Created follow-up reminder from assistant query: "${message}"`,
              contactName: contactNameArg,
              dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]
            }, tenantId, userId);

            sendEvent('tool_result', { toolName: 'createTask', result: taskRes });

            assistantText = `I have successfully scheduled a follow-up task:\n` +
              `- **Task Title**: "${title}"\n` +
              `- **Due Date**: Tomorrow\n` +
              `- **Status**: PENDING\n\n` +
              (targetContact 
                ? (autoCreated 
                  ? `Linked directly to new contact profile **${targetContact.name}**.` 
                  : `Linked directly to contact profile **${targetContact.name}**.`) 
                : `Created as unlinked task.`);
            explanationText = `Scheduled task reminder. Confidence: 97%`;
          }
          // 6. Search / Find Contacts
          else if (lowercaseMsg.includes('search') || lowercaseMsg.includes('find') || lowercaseMsg.includes('who is') || lowercaseMsg.includes('about')) {
            let nameQuery = '';

            if (matchedContact) {
              nameQuery = matchedContact.name;
            } else {
              const patterns = [
                /search for contacts named\s+([A-Za-z\s]+)/i,
                /search for\s+([A-Za-z\s]+)/i,
                /find contacts named\s+([A-Za-z\s]+)/i,
                /find out about\s+([A-Za-z\s]+)/i,
                /find\s+([A-Za-z\s]+)/i,
                /who is\s+([A-Za-z\s]+)/i,
                /about\s+([A-Za-z\s]+)/i
              ];

              for (const pattern of patterns) {
                const match = message.match(pattern);
                if (match) {
                  nameQuery = match[1].trim();
                  break;
                }
              }

              if (!nameQuery) {
                nameQuery = message
                  .replace(/search/i, '')
                  .replace(/find/i, '')
                  .replace(/who/i, '')
                  .replace(/is/i, '')
                  .trim();
              }
            }

            sendEvent('tool', { toolName: 'searchContacts', args: { query: nameQuery } });
            const contactRes = await executeTool('searchContacts', { query: nameQuery }, tenantId, userId);
            sendEvent('tool_result', { toolName: 'searchContacts', result: contactRes });

            if (contactRes.contacts && contactRes.contacts.length > 0) {
              assistantText = `I found the following contacts matching **"${nameQuery}"** in your CRM:\n\n` +
                contactRes.contacts.map(c => `- **${c.name}** (${c.phone}) | email: ${c.email} | deals: ${c.deals}`).join('\n') +
                `\n\nWould you like me to schedule a meeting or send a WhatsApp message to them?`;
              explanationText = `Queried the contacts database matching "${nameQuery}". Confidence: 98%`;
            } else {
              assistantText = `I couldn't find any contact matching **"${nameQuery}"** in your CRM.\n\nHere are some existing contacts:\n` +
                allContacts.map(c => `- **${c.name}** (${c.phone})`).join('\n');
              explanationText = `No records matched search query in database.`;
            }
          }
          // 7. Metrics Check
          else if (lowercaseMsg.includes('metrics') || lowercaseMsg.includes('dashboard') || lowercaseMsg.includes('kpi') || lowercaseMsg.includes('pipeline') || lowercaseMsg.includes('revenue')) {
            sendEvent('tool', { toolName: 'fetchBusinessMetrics', args: {} });
            const metricsRes = await executeTool('fetchBusinessMetrics', {}, tenantId, userId);
            sendEvent('tool_result', { toolName: 'fetchBusinessMetrics', result: metricsRes });

            const m = metricsRes.metrics;
            assistantText = `Here is a summary of current metrics:\n` +
              `- **Active Pipeline**: $${m.revenuePipeline.toLocaleString()} (${m.activeOpportunities} deals)\n` +
              `- **Won Revenue**: $${m.wonRevenue.toLocaleString()} (${m.wonDeals} deals)\n` +
              `- **Pending Tasks**: ${m.pendingFollowUps}\n` +
              `- **Contacts Count**: ${m.totalContacts}`;
            explanationText = `Loaded operational KPIs. Confidence: 99%`;
          }
          // 8. Trigger Workflow
          else if (lowercaseMsg.includes('workflow') || lowercaseMsg.includes('automation')) {
            const wfs = await prisma.workflow.findMany({ where: { tenantId } });
            if (wfs.length > 0) {
              const targetWf = wfs[0];
              sendEvent('tool', { toolName: 'triggerWorkflow', args: { workflowId: targetWf.id } });
              const wfRes = await executeTool('triggerWorkflow', { workflowId: targetWf.id }, tenantId, userId);
              sendEvent('tool_result', { toolName: 'triggerWorkflow', result: wfRes });

              assistantText = `I have triggered the automation workflow **"${targetWf.name}"**.\n` +
                `- **Status**: EXECUTION_SUCCESSFUL\n` +
                `- Nodes processed: Lead Intake $\rightarrow$ AI Qualification $\rightarrow$ Send WhatsApp.`;
              explanationText = `Triggered workflow scheduler event. Confidence: 96%`;
            } else {
              assistantText = `I couldn't find any configured workflows to trigger.`;
              explanationText = `Bypassed workflow tool.`;
            }
          }
          // 8.5. Draft B2B Proposal / Quote / Contract
          else if (lowercaseMsg.includes('proposal') || lowercaseMsg.includes('draft') || lowercaseMsg.includes('contract') || lowercaseMsg.includes('pricing') || lowercaseMsg.includes('quote')) {
            let targetContact = matchedContact;
            const clientName = targetContact ? targetContact.name : 'Rohan Sharma';
            const companyName = 'Sharma Capital';
            const valueStr = lowercaseMsg.includes('45') ? '₹45,00,000' : '₹75,00,000';

            assistantText = `### B2B Enterprise Hardware Contract Proposal\n\n` +
              `- **Client Name**: ${clientName}\n` +
              `- **Client Company**: ${companyName}\n` +
              `- **Total Contract Value**: **${valueStr}** (Inclusive of all applicable Indian taxes)\n\n` +
              `---\n\n` +
              `#### **Scope of Deliverables**\n` +
              `1. **Enterprise 5G Edge Routers**: Provision and deployment of 100 industrial-grade high-throughput 5G routers supporting dual-SIM failovers.\n` +
              `2. **Priority Network Support SLA**: 24/7 technical operations helpline with 99.9% uptime guarantees.\n` +
              `3. **Installation & Calibration**: On-site validation and hardware sync completed by senior field engineers.\n\n` +
              `#### **Commercial Terms**\n` +
              `* **Payment Schedule**: 40% advance payment, 40% upon shipping, 20% post-calibration signing.\n` +
              `* **Delivery Lead Time**: 3-4 business weeks from contract sign-off.\n\n` +
              `---\n` +
              `*AI Proposal Draft generated using **gemini-1.5-flash** capability template.*`;

            explanationText = `Generated custom B2B pricing proposal. Confidence: 98%`;
          }
          // 9. Dynamic Capabilities Explanation
          else if (lowercaseMsg.includes('what can you do') || lowercaseMsg.includes('help') || lowercaseMsg.includes('capabilities') || lowercaseMsg.includes('features') || lowercaseMsg.includes('guide')) {
            assistantText = `I am the DareX OS primary assistant. Here are my main functional tool calling capabilities:\n\n` +
              `1. **CRM & Deals**: Query, update, or create contacts/deals (e.g. *'who is Mahith?'*).\n` +
              `2. **Scheduler**: Schedule client calendar meetings (e.g. *'schedule a meeting'*).\n` +
              `3. **Tasking**: Complete or create pending reminder tasks.\n` +
              `4. **Communications**: Send WhatsApp or Email alerts to customer profiles.\n` +
              `5. **Health Insights**: Analyze customer satisfaction and churn health score predictions.\n` +
              `6. **Workflows**: Trigger visual automated loops.`;
            explanationText = `Explained AI command tools.`;
          }
          // 10. Default Greetings / Fallbacks
          else {
            assistantText = `Hello! I am your DareXAI Assistant for **${tenant.name}**.\n\n` +
              `You can ask me to: search contacts, schedule meetings, fetch health predictions, or trigger workflows.\n` +
              `Try: *"Schedule a meeting with Mahith"* or *"Check health score for Mahith"*`;
            explanationText = `Guiding workspace assistant.`;
          }

          // Stream mock chunks
          const words = assistantText.split(' ');
          for (let i = 0; i < words.length; i++) {
            sendEvent('text', { content: words[i] + ' ' });
            await new Promise(resolve => setTimeout(resolve, 35));
          }

          // Output explainability
          sendEvent('explanation', { content: explanationText });

          // Save assistant message
          await prisma.chatMessage.create({
            data: {
              sessionId: session.id,
              role: 'assistant',
              content: assistantText,
              explanation: explanationText
            }
          });

          controller.close();
          return;
        }

        // ══════════════════════════════════════════════════
        // REAL GEMINI RUNTIME (Agent ReAct Loop)
        // ══════════════════════════════════════════════════
        try {
          const model = getAgentModel(tenant);
          if (!model) {
            throw new Error('Generative model setup failed');
          }

          const contents = historyMessages.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content }]
          }));

          contents.push({ role: 'user', parts: [{ text: message }] });

          const responseStream = await model.generateContentStream({ contents });
          let assistantResponseText = '';
          let toolCallsMade = [];

          for await (const chunk of responseStream.stream) {
            const text = chunk.text();
            if (text) {
              assistantResponseText += text;
              sendEvent('text', { content: text });
            }

            const functionCalls = chunk.functionCalls;
            if (functionCalls && functionCalls.length > 0) {
              for (const fc of functionCalls) {
                const toolName = fc.name;
                const args = fc.args;

                sendEvent('tool', { toolName, args });
                toolCallsMade.push({ name: toolName, args, status: 'completed' });

                const toolResult = await executeTool(toolName, args, tenantId, userId);
                sendEvent('tool_result', { toolName, result: toolResult });

                contents.push({
                  role: 'model',
                  parts: [{ functionCall: { name: fc.name, args: fc.args } }]
                });

                contents.push({
                  role: 'user',
                  parts: [{ functionResponse: { name: fc.name, response: toolResult } }]
                });

                const followUpStream = await model.generateContentStream({ contents });
                for await (const followUpChunk of followUpStream.stream) {
                  const followUpText = followUpChunk.text();
                  if (followUpText) {
                    assistantResponseText += followUpText;
                    sendEvent('text', { content: followUpText });
                  }
                }
              }
            }
          }

          let cleanContent = assistantResponseText;
          let explanationText = '';
          
          const reasoningMatch = assistantResponseText.match(/(?:\[REASONING\]|Reasoning:)\s*([\s\S]+)/i);
          if (reasoningMatch) {
            explanationText = reasoningMatch[1].trim();
            cleanContent = assistantResponseText.replace(/(?:\[REASONING\]|Reasoning:)\s*[\s\S]+/i, '').trim();
          } else {
            explanationText = `Executed operational business query instructions.`;
          }

          sendEvent('explanation', { content: explanationText });

          await prisma.chatMessage.create({
            data: {
              sessionId: session.id,
              role: 'assistant',
              content: cleanContent,
              explanation: explanationText
            }
          });

        } catch (err) {
          console.error('Gemini API Error:', err);
          sendEvent('error', { error: err.message });
          sendEvent('text', { content: `Error running Gemini model: ${err.message}` });
        } finally {
          controller.close();
        }
      }
    });

    return new Response(customReadableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive'
      }
    });
  } catch (error) {
    console.error('API chat handler failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
