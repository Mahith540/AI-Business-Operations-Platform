const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database...');
  await prisma.auditLog.deleteMany({});
  await prisma.aPIKey.deleteMany({});
  await prisma.workflow.deleteMany({});
  await prisma.note.deleteMany({});
  await prisma.document.deleteMany({});
  await prisma.meeting.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.communicationTimelineItem.deleteMany({});
  await prisma.opportunity.deleteMany({});
  await prisma.contact.deleteMany({});
  await prisma.company.deleteMany({});
  await prisma.lead.deleteMany({});
  await prisma.refreshToken.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.tenant.deleteMany({});

  console.log('Seeding tenants...');
  const tenant1 = await prisma.tenant.create({
    data: {
      name: 'Acme Corp',
      industry: 'Technology Hardware',
      tone: 'professional'
    }
  });

  const tenant2 = await prisma.tenant.create({
    data: {
      name: 'Pulse Media',
      industry: 'Marketing Agency',
      tone: 'friendly'
    }
  });

  console.log('Seeding users...');
  const passwordHash = await bcrypt.hash('password123', 10);

  const user1 = await prisma.user.create({
    data: {
      email: 'acme@darexai.com',
      passwordHash,
      name: 'Sarah Connor',
      role: 'ADMIN',
      tenantId: tenant1.id
    }
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'pulse@darexai.com',
      passwordHash,
      name: 'Michael Scott',
      role: 'ADMIN',
      tenantId: tenant2.id
    }
  });

  console.log('Seeding companies...');
  const company1 = await prisma.company.create({
    data: {
      name: 'TechSolutions LLC',
      domain: 'techsolutions.com',
      industry: 'Enterprise Software',
      tenantId: tenant1.id
    }
  });

  const company2 = await prisma.company.create({
    data: {
      name: 'Innovate Labs',
      domain: 'innovate.org',
      industry: 'Biotech Research',
      tenantId: tenant1.id
    }
  });

  const company3 = await prisma.company.create({
    data: {
      name: 'Miller Bakery Enterprise',
      domain: 'millerbakery.com',
      industry: 'Food & Beverage',
      tenantId: tenant2.id
    }
  });

  console.log('Seeding contacts...');
  // Tenant 1 Contacts
  const contact1 = await prisma.contact.create({
    data: {
      name: 'John Doe',
      email: 'johndoe@techsolutions.com',
      phone: '+15550100',
      companyId: company1.id,
      tenantId: tenant1.id
    }
  });

  const contact2 = await prisma.contact.create({
    data: {
      name: 'Jane Smith',
      email: 'janesmith@innovate.org',
      phone: '+15550200',
      companyId: company2.id,
      tenantId: tenant1.id
    }
  });

  const contactMock = await prisma.contact.create({
    data: {
      name: 'Mahith',
      email: 'mahithnaidu540@gmail.com',
      phone: '+9542130703',
      tenantId: tenant1.id
    }
  });

  // Tenant 2 Contacts
  const contact3 = await prisma.contact.create({
    data: {
      name: 'Bob Miller',
      email: 'bob@millerbakery.com',
      phone: '+15550300',
      companyId: company3.id,
      tenantId: tenant2.id
    }
  });

  const contact4 = await prisma.contact.create({
    data: {
      name: 'Alice Johnson',
      email: 'alice@boutiquestyle.com',
      phone: '+15550400',
      tenantId: tenant2.id
    }
  });

  console.log('Seeding leads...');
  await prisma.lead.create({
    data: {
      name: 'Bruce Wayne',
      email: 'bruce@waynecorp.com',
      phone: '+15550999',
      status: 'NEW',
      source: 'Website Form',
      tenantId: tenant1.id
    }
  });

  await prisma.lead.create({
    data: {
      name: 'Clark Kent',
      email: 'clark@dailyplanet.com',
      phone: '+15550888',
      status: 'NURTURING',
      source: 'Direct Outreach',
      tenantId: tenant2.id
    }
  });

  console.log('Seeding opportunities...');
  // Tenant 1 Opportunities
  await prisma.opportunity.create({
    data: {
      title: '10x AI Server Rack Deal',
      value: 7500000.0,
      status: 'QUALIFIED',
      nextBestAction: 'Schedule technical spec presentation with Sarah Conner next Tuesday.',
      contactId: contact1.id,
      tenantId: tenant1.id
    }
  });

  await prisma.opportunity.create({
    data: {
      title: 'Edge Computing Setup',
      value: 1500000.0,
      status: 'LEAD',
      nextBestAction: 'AI Suggestion: Send WhatsApp message to Jane Smith with enterprise specifications brochure.',
      contactId: contact2.id,
      tenantId: tenant1.id
    }
  });

  // Tenant 2 Opportunities
  await prisma.opportunity.create({
    data: {
      title: 'SEO Retainer',
      value: 350000.0,
      status: 'CONTACTED',
      nextBestAction: 'Share local search engine audit report completed last week.',
      contactId: contact3.id,
      tenantId: tenant2.id
    }
  });

  await prisma.opportunity.create({
    data: {
      title: 'Full Social Media Revamp',
      value: 1200000.0,
      status: 'WON',
      nextBestAction: 'Onboard Alice on Content Calendars and assign campaign manager.',
      contactId: contact4.id,
      tenantId: tenant2.id
    }
  });

  console.log('Seeding communication timelines...');
  // John Doe Timeline
  await prisma.communicationTimelineItem.create({
    data: {
      contactId: contact1.id,
      tenantId: tenant1.id,
      type: 'WHATSAPP_IN',
      content: 'Hey Sarah! Heard about your liquid-cooled server racks. Do they support high-density configurations, and what is the typical lead time?',
      direction: 'incoming',
      aiSummary: 'Customer inquiring about cooling capability and lead times for server racks.',
      sentiment: 'Positive',
      intent: 'Buying',
      nextAction: 'Confirm cooling configuration specifications.',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000)
    }
  });

  await prisma.communicationTimelineItem.create({
    data: {
      contactId: contact1.id,
      tenantId: tenant1.id,
      type: 'WHATSAPP_OUT',
      content: 'Hi John, yes, they fully support high-density arrays up to 40kW per rack. Typical lead time is 4-6 weeks depending on custom configurations.',
      direction: 'outgoing',
      aiSummary: 'Replied with server technical metrics and delivery times.',
      sentiment: 'Neutral',
      intent: 'Support',
      timestamp: new Date(Date.now() - 23 * 60 * 60 * 1000)
    }
  });

  await prisma.communicationTimelineItem.create({
    data: {
      contactId: contact1.id,
      tenantId: tenant1.id,
      type: 'CALL',
      content: 'Phone Call with John. Discussed their data center power requirements. John wants a detailed quote for 10 racks. He seemed happy with the tech specs.',
      direction: 'outgoing',
      aiSummary: 'Detailed spec alignment phone discussion.',
      sentiment: 'Positive',
      intent: 'Buying',
      nextAction: 'Prepare custom price proposal.',
      timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000)
    }
  });

  // Bob Miller Timeline
  await prisma.communicationTimelineItem.create({
    data: {
      contactId: contact3.id,
      tenantId: tenant2.id,
      type: 'EMAIL',
      content: 'Hi Pulse Team, we are seeing a drop in our local Google Maps rankings. Our bakery needs more foot traffic. Can you audit our SEO?',
      direction: 'incoming',
      aiSummary: 'Lead requesting local SEO audit to increase bakery traffic.',
      sentiment: 'Negative',
      intent: 'Query',
      nextAction: 'Generate local SEO audit.',
      timestamp: new Date(Date.now() - 36 * 60 * 60 * 1000)
    }
  });

  console.log('Seeding tasks...');
  await prisma.task.create({
    data: {
      title: 'Send Custom Quote to John',
      description: 'Prepare B2B pricing sheet for 10 liquid cooled racks with 15% bulk discount.',
      status: 'PENDING',
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      contactId: contact1.id,
      tenantId: tenant1.id
    }
  });

  await prisma.task.create({
    data: {
      title: 'Draft local SEO Audit report for Bob',
      description: 'Analyze competitors keywords and local map placements for Miller Bakery.',
      status: 'PENDING',
      dueDate: new Date(Date.now() + 48 * 60 * 60 * 1000),
      contactId: contact3.id,
      tenantId: tenant2.id
    }
  });

  console.log('Seeding meetings...');
  await prisma.meeting.create({
    data: {
      title: 'AI Server Spec Alignment',
      description: 'Review technical server drawings and rack space with John.',
      startTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() + 25 * 60 * 60 * 1000),
      contactId: contact1.id,
      tenantId: tenant1.id
    }
  });

  console.log('Seeding documents...');
  await prisma.document.create({
    data: {
      name: 'Liquid_Cooling_Specs_v2.pdf',
      url: 'https://darexai-demo/files/specs.pdf',
      summary: 'Liquid cooling server hardware constraints and rack parameters.',
      size: 2450000,
      tenantId: tenant1.id
    }
  });

  console.log('Seeding notes...');
  await prisma.note.create({
    data: {
      title: 'John Doe Meeting Follow-up Note',
      content: 'John requested bulk tier pricing. High interest in 40kW server racks.',
      contactId: contact1.id,
      tenantId: tenant1.id
    }
  });

  console.log('Seeding workflows...');
  await prisma.workflow.create({
    data: {
      name: 'Enterprise Lead Qualification Flow',
      status: 'ACTIVE',
      triggerType: 'lead_intake',
      nodesJson: JSON.stringify([
        { id: '1', type: 'trigger', name: 'Lead Intake', desc: 'Activates when a new website form is received.' },
        { id: '2', type: 'condition', name: 'AI Qualification', desc: 'Computes purchase intent score.' },
        { id: '3', type: 'action', name: 'Send WhatsApp', desc: 'Dispatches auto-nurturing templates.' }
      ]),
      tenantId: tenant1.id
    }
  });

  console.log('Seeding API keys...');
  await prisma.aPIKey.create({
    data: {
      name: 'Meta Webhook Dev Sandbox',
      key: 'sk_live_meta_sandbox_key_67890',
      tenantId: tenant1.id
    }
  });

  console.log('Seeding audit logs...');
  await prisma.auditLog.create({
    data: {
      tenantId: tenant1.id,
      userId: user1.id,
      action: 'TENANT_ONBOARDED',
      details: 'Tenant Acme Corp initialized and first admin user Sarah Connor created.',
      ipAddress: '127.0.0.1'
    }
  });

  await prisma.auditLog.create({
    data: {
      tenantId: tenant2.id,
      userId: user2.id,
      action: 'TENANT_ONBOARDED',
      details: 'Tenant Pulse Media initialized and first admin user Michael Scott created.',
      ipAddress: '127.0.0.1'
    }
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
