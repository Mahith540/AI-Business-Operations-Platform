'use client';

import React from 'react';
import { BarChart3, TrendingUp, Users, ArrowUpRight, MessageSquare, Clock } from 'lucide-react';

export default function Analytics({ accessToken }) {
  
  // Custom mock analytics parameters
  const funnelSteps = [
    { stage: '1. Lead Intake', count: 124, percentage: '100%' },
    { stage: '2. Contacted', count: 85, percentage: '68%' },
    { stage: '3. Qualified (AI)', count: 48, percentage: '38%' },
    { stage: '4. Won / Closed', count: 18, percentage: '14%' }
  ];

  const conversionTrends = [
    { month: 'Jan', rate: '11.2%', deals: 12 },
    { month: 'Feb', rate: '12.4%', deals: 14 },
    { month: 'Mar', rate: '13.8%', deals: 15 },
    { month: 'Apr', rate: '14.1%', deals: 18 }
  ];

  return (
    <div className="flex flex-col gap-lg" style={{ animation: 'fadeIn 0.3s ease-out' }}>
      
      {/* KPI Stats */}
      <div className="grid-3">
        <div className="card flex flex-col gap-xs">
          <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Overall Conversion Rate</span>
            <TrendingUp size={14} style={{ color: 'var(--success)' }} />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '4px' }}>14.1%</div>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>+2.1% from last month</span>
        </div>

        <div className="card flex flex-col gap-xs">
          <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Avg Response Time</span>
            <Clock size={14} style={{ color: 'var(--selected)' }} />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '4px' }}>1.8 mins</div>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>AI replies auto-dispatched</span>
        </div>

        <div className="card flex flex-col gap-xs">
          <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Message Volume</span>
            <MessageSquare size={14} style={{ color: 'var(--warning)' }} />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '4px' }}>428 logs</div>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>WhatsApp + Email + API Webhooks</span>
        </div>
      </div>

      <div className="grid-2">
        
        {/* Sales Funnel Chart */}
        <div className="card flex flex-col gap-md">
          <div className="card-header" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
            <h3 className="card-title flex items-center gap-xs">
              <BarChart3 size={14} /> Operations Funnel Analytics
            </h3>
            <span className="card-subtitle">Volume retention</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '8px 0' }}>
            {funnelSteps.map((step, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'between', fontSize: '0.75rem' }}>
                  <span style={{ fontWeight: 600 }}>{step.stage}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{step.count} ({step.percentage})</span>
                </div>
                {/* Custom monochrome bar */}
                <div style={{ width: '100%', height: '8px', background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: step.percentage, height: '100%', background: '#ffffff' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Conversion Rate Trends Table */}
        <div className="card flex flex-col gap-md">
          <div className="card-header" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
            <h3 className="card-title">Conversion & Won Deals Trend</h3>
            <span className="card-subtitle">Monthly logs</span>
          </div>

          <div className="table-container" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Conversion Rate</th>
                  <th>Won Opportunities</th>
                </tr>
              </thead>
              <tbody>
                {conversionTrends.map((trend, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 600 }}>{trend.month}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{trend.rate}</td>
                    <td>{trend.deals} deals</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
