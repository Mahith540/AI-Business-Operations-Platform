export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { authenticate } from '../../../lib/auth';
import prisma from '../../../lib/db';
import { logAudit } from '../../../lib/security';

export async function GET(req) {
  try {
    const authUser = await authenticate(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tenantId } = authUser;

    const [
      totalContacts,
      totalCompanies,
      totalLeads,
      opportunities,
      pendingTasks,
      upcomingMeetings,
      totalDocuments,
      recentTimeline,
      recentAudit,
      unreadWhatsApp
    ] = await Promise.all([
      prisma.contact.count({ where: { tenantId } }),
      prisma.company.count({ where: { tenantId } }),
      prisma.lead.count({ where: { tenantId } }),
      prisma.opportunity.findMany({ where: { tenantId } }),
      prisma.task.count({ where: { tenantId, status: 'PENDING' } }),
      prisma.meeting.findMany({
        where: { tenantId, startTime: { gte: new Date() } },
        orderBy: { startTime: 'asc' },
        take: 5
      }),
      prisma.document.count({ where: { tenantId } }),
      prisma.communicationTimelineItem.findMany({
        where: { tenantId },
        orderBy: { timestamp: 'desc' },
        include: { contact: true },
        take: 5
      }),
      prisma.auditLog.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        include: { user: true },
        take: 5
      }),
      prisma.communicationTimelineItem.count({
        where: { tenantId, type: 'WHATSAPP_IN' }
      })
    ]);

    const activeOpps = opportunities.filter(o => !['WON', 'LOST'].includes(o.status));
    const revenuePipeline = activeOpps.reduce((sum, o) => sum + o.value, 0);
    const wonDeals = opportunities.filter(o => o.status === 'WON');
    const wonRevenue = wonDeals.reduce((sum, o) => sum + o.value, 0);

    return NextResponse.json({
      success: true,
      metrics: {
        totalContacts,
        totalCompanies,
        totalLeads,
        activeOpportunities: activeOpps.length,
        revenuePipeline,
        wonDeals: wonDeals.length,
        wonRevenue,
        pendingFollowUps: pendingTasks,
        unreadWhatsApp,
        totalDocuments,
        upcomingMeetings: upcomingMeetings.map(m => ({
          id: m.id,
          title: m.title,
          startTime: m.startTime
        })),
        recentActivity: recentTimeline.map(t => ({
          id: t.id,
          type: t.type,
          content: t.content,
          contactName: t.contact?.name || 'Unknown',
          timestamp: t.timestamp
        })),
        recentAuditActions: recentAudit.map(a => ({
          id: a.id,
          action: a.action,
          details: a.details,
          userName: a.user?.name || 'System',
          createdAt: a.createdAt
        }))
      }
    });

  } catch (error) {
    console.error('Fetch dashboard metrics failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
