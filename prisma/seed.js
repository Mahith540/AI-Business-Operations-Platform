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
      name: 'Sharma Capital',
      domain: 'sharmacapital.in',
      industry: 'Financial Services',
      tenantId: tenant1.id
    }
  });

  const company4 = await prisma.company.create({
    data: {
      name: 'Patel Ventures',
      domain: 'patelventures.in',
      industry: 'Venture Capital',
      tenantId: tenant1.id
    }
  });

  const company5 = await prisma.company.create({
    data: {
      name: 'Singh Logistics',
      domain: 'singhlogistics.com',
      industry: 'Logistics & Supply Chain',
      tenantId: tenant1.id
    }
  });

  console.log('Seeding contacts...');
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
      phone: '+919542130703',
      tenantId: tenant1.id
    }
  });

  const contactSharma = await prisma.contact.create({
    data: {
      name: 'Rohan Sharma',
      email: 'rohan@sharmacapital.in',
      phone: '+919812345678',
      companyId: company3.id,
      tenantId: tenant1.id
    }
  });

  const contactPatel = await prisma.contact.create({
    data: {
      name: 'Aditi Patel',
      email: 'aditi@patelventures.in',
      phone: '+919912345678',
      companyId: company4.id,
      tenantId: tenant1.id
    }
  });

  const contactSingh = await prisma.contact.create({
    data: {
      name: 'Kabir Singh',
      email: 'kabir@singhlogistics.com',
      phone: '+919712345678',
      companyId: company5.id,
      tenantId: tenant1.id
    }
  });

  const contactIyer = await prisma.contact.create({
    data: {
      name: 'Meera Iyer',
      email: 'meera@iyerconsulting.com',
      phone: '+919612345678',
      tenantId: tenant1.id
    }
  });

  const contactVerma = await prisma.contact.create({
    data: {
      name: 'Vikram Verma',
      email: 'vikram@vermatech.co.in',
      phone: '+919512345678',
      tenantId: tenant1.id
    }
  });

  // Tenant 2 Contacts
  const contactPulse1 = await prisma.contact.create({
    data: {
      name: 'Bob Miller',
      email: 'bob@millerbakery.com',
      phone: '+15550300',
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

  console.log('Seeding opportunities...');
  // Tenant 1 Opportunities (Lakhs/Crores INR values)
  await prisma.opportunity.create({
    data: {
      title: '10x AI Server Rack Deal',
      value: 7500000.0, // 75 Lakhs
      status: 'QUALIFIED',
      nextBestAction: 'Schedule technical spec presentation with Sarah Connor next Tuesday.',
      contactId: contact1.id,
      tenantId: tenant1.id
    }
  });

  await prisma.opportunity.create({
    data: {
      title: 'Edge Computing Setup',
      value: 1500000.0, // 15 Lakhs
      status: 'LEAD',
      nextBestAction: 'AI Suggestion: Send WhatsApp message to Jane Smith with specifications brochure.',
      contactId: contact2.id,
      tenantId: tenant1.id
    }
  });

  await prisma.opportunity.create({
    data: {
      title: '5G Router Hardware Contract',
      value: 4500000.0, // 45 Lakhs
      status: 'CONTACTED',
      nextBestAction: 'Prepare B2B bulk pricing proposal quote and email contact.',
      contactId: contactSharma.id,
      tenantId: tenant1.id
    }
  });

  await prisma.opportunity.create({
    data: {
      title: 'Liquid Cooling Prototype Sync',
      value: 1250000.0, // 12.5 Lakhs
      status: 'LEAD',
      nextBestAction: 'AI Suggestion: Schedule discovery call or prototype demo.',
      contactId: contactPatel.id,
      tenantId: tenant1.id
    }
  });

  await prisma.opportunity.create({
    data: {
      title: 'Enterprise Cloud Migration',
      value: 9500000.0, // 95 Lakhs
      status: 'WON',
      nextBestAction: 'Trigger customer onboarding playbook and assign manager.',
      contactId: contactSingh.id,
      tenantId: tenant1.id
    }
  });

  await prisma.opportunity.create({
    data: {
      title: 'GPU Cluster Expansion Phase 2',
      value: 18000000.0, // 1.8 Crore
      status: 'QUALIFIED',
      nextBestAction: 'Schedule GPU allocation confirmation call with Vikram.',
      contactId: contactVerma.id,
      tenantId: tenant1.id
    }
  });

  await prisma.opportunity.create({
    data: {
      title: 'IoT Fleet Management Integration',
      value: 2200000.0, // 22 Lakhs
      status: 'LOST',
      nextBestAction: 'Evaluate reason for lost deal (pricing vs competitor product).',
      contactId: contactIyer.id,
      tenantId: tenant1.id
    }
  });

  await prisma.opportunity.create({
    data: {
      title: 'Smart Factory Automation Deal',
      value: 6500000.0, // 65 Lakhs
      status: 'CONTACTED',
      nextBestAction: 'AI Suggestion: Log demo session details and outline factory network parameters.',
      contactId: contact2.id,
      tenantId: tenant1.id
    }
  });

  console.log('Seeding communication timelines...');
  // Timeline messages
  await prisma.communicationTimelineItem.create({
    data: {
      contactId: contactSharma.id,
      tenantId: tenant1.id,
      type: 'WHATSAPP_IN',
      content: 'Hello, we need a quote for 100 enterprise 5G routers. Is there a bulk discount available?',
      direction: 'incoming',
      aiSummary: 'Customer requesting quote and volume discount details on 5G hardware.',
      sentiment: 'Positive',
      intent: 'Buying',
      nextAction: 'Calculate volume tier discount.',
      timestamp: new Date(Date.now() - 6 * 3600000)
    }
  });

  await prisma.communicationTimelineItem.create({
    data: {
      contactId: contactSharma.id,
      tenantId: tenant1.id,
      type: 'WHATSAPP_OUT',
      content: 'Hi Rohan! Yes, we offer up to a 15% discount for orders exceeding 50 units. I am drafting a proposal now.',
      direction: 'outgoing',
      aiSummary: 'Confirmed volume discount pricing policy.',
      sentiment: 'Neutral',
      intent: 'Support',
      timestamp: new Date(Date.now() - 5 * 3600000)
    }
  });

  await prisma.communicationTimelineItem.create({
    data: {
      contactId: contactSingh.id,
      tenantId: tenant1.id,
      type: 'EMAIL',
      content: 'Dear Sarah, the cloud contract is finalized. Let us start onboarding on Monday.',
      direction: 'incoming',
      aiSummary: 'Client confirmed cloud contract execution and onboarding schedule.',
      sentiment: 'Positive',
      intent: 'Buying',
      nextAction: 'Initiate onboarding playbook.',
      timestamp: new Date(Date.now() - 24 * 3600000)
    }
  });

  await prisma.communicationTimelineItem.create({
    data: {
      contactId: contactPatel.id,
      tenantId: tenant1.id,
      type: 'CALL',
      content: 'Phone call with Aditi. She requested a prototype demo. Shared technical details and availability.',
      direction: 'outgoing',
      aiSummary: 'Technical demo scheduling alignment call.',
      sentiment: 'Positive',
      intent: 'Buying',
      nextAction: 'Schedule calendar slot.',
      timestamp: new Date(Date.now() - 12 * 3600000)
    }
  });

  console.log('Seeding tasks...');
  await prisma.task.create({
    data: {
      title: 'Send Custom Quote to Rohan',
      description: 'Prepare B2B pricing sheet for 100 routers with 15% bulk discount.',
      status: 'PENDING',
      priority: 'HIGH',
      dueDate: new Date(Date.now() + 12 * 3600000),
      contactId: contactSharma.id,
      tenantId: tenant1.id
    }
  });

  await prisma.task.create({
    data: {
      title: 'Confirm Onboarding for Kabir',
      description: 'Assign onboarding engineer and schedule kick-off call.',
      status: 'PENDING',
      priority: 'MEDIUM',
      dueDate: new Date(Date.now() + 36 * 3600000),
      contactId: contactSingh.id,
      tenantId: tenant1.id
    }
  });

  await prisma.task.create({
    data: {
      title: 'Share Prototype Catalog with Aditi',
      description: 'Email liquid cooling technical documents and catalog.',
      status: 'COMPLETED',
      priority: 'LOW',
      dueDate: new Date(Date.now() - 6 * 3600000),
      contactId: contactPatel.id,
      tenantId: tenant1.id
    }
  });

  console.log('Seeding meetings for Calendar highlights...');
  // Calendar items (activities)
  const now = new Date();
  await prisma.meeting.create({
    data: {
      title: '5G Router Discovery Sync',
      description: 'Review technical router specs and pricing tiers with Rohan.',
      startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 10, 0),
      endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 11, 0),
      contactId: contactSharma.id,
      tenantId: tenant1.id
    }
  });

  await prisma.meeting.create({
    data: {
      title: 'GPU Cluster Architecture Spec Review',
      description: 'Deep-dive review of Vikram’s server drawings.',
      startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3, 14, 0),
      endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3, 16, 0),
      contactId: contactVerma.id,
      tenantId: tenant1.id
    }
  });

  await prisma.meeting.create({
    data: {
      title: 'Liquid Cooling Demo Call',
      description: 'Live test run of cooling setup.',
      startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 11, 30),
      endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12, 30),
      contactId: contactPatel.id,
      tenantId: tenant1.id
    }
  });

  console.log('Seeding documents & notes...');
  await prisma.document.create({
    data: {
      name: 'Liquid_Cooling_Specs_v2.pdf',
      url: 'https://darexai-demo/files/specs.pdf',
      summary: 'Liquid cooling server hardware constraints and rack parameters.',
      size: 2450000,
      tenantId: tenant1.id
    }
  });

  await prisma.note.create({
    data: {
      title: 'Rohan Sharma Meeting Notes',
      content: 'High interest in 100 routers. Target deployment deadline: October.',
      contactId: contactSharma.id,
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

  console.log('Database seeded successfully with rich Indian Rupee mock data!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
