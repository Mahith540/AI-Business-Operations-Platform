'use client';

import React, { useState, useEffect } from 'react';
import { Target, DollarSign, Clock, MessageSquare, ShieldAlert, Activity, ArrowUpRight, Zap, Mail, Phone, RefreshCw } from 'lucide-react';

export default function Dashboard({ accessToken }) {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [animated, setAnimated] = useState({
    pipeline: 0,
    openOpps: 0,
    followUps: 0,
    unreadWhatsApp: 0
  });

  useEffect(() => {
    async function fetchDashboard() {
      try {
        setLoading(true);
        const res = await fetch('/api/dashboard', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        const data = await res.json();
        if (data.success) {
          setMetrics(data.metrics);
          animateKPIs(data.metrics);
        } else {
          setError(data.error || 'Failed to load dashboard metrics');
        }
      } catch (err) {
        setError('Connection error fetching metrics');
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [accessToken]);

  const animateKPIs = (target) => {
    const duration = 1000; // ms
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const ease = progress * (2 - progress); // easeOutQuad

      setAnimated({
        pipeline: Math.floor(ease * target.revenuePipeline),
        openOpps: Math.floor(ease * target.activeOpportunities),
        followUps: Math.floor(ease * target.pendingFollowUps),
        unreadWhatsApp: Math.floor(ease * target.unreadWhatsApp)
      });

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setAnimated({
          pipeline: target.revenuePipeline,
          openOpps: target.activeOpportunities,
          followUps: target.pendingFollowUps,
          unreadWhatsApp: target.unreadWhatsApp
        });
      }
    };

    requestAnimationFrame(step);
  };

  const formatCurrency = (value) => {
    // Format to Indian Rupees (INR) with Indian Numbering System (Lakhs/Crores)
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const triggerAction = (actionText) => {
    setToast({
      message: `Triggered AI request: "${actionText}". Ask DareX in the AI Agent tab.`,
      type: 'success'
    });
    setTimeout(() => setToast(null), 4000);
  };

  const getTimelineIcon = (type) => {
    switch (type) {
      case 'WHATSAPP_IN':
      case 'WHATSAPP_OUT':
        return <MessageSquare size={14} />;
      case 'EMAIL':
        return <Mail size={14} />;
      default:
        return <Phone size={14} />;
    }
  };

  const getTimelineIconClass = (type) => {
    switch (type) {
      case 'WHATSAPP_IN':
      case 'WHATSAPP_OUT':
        return 'timeline-icon whatsapp';
      case 'EMAIL':
        return 'timeline-icon email';
      default:
        return 'timeline-icon call';
    }
  };

  const getActivityItemClass = (type) => {
    switch (type) {
      case 'WHATSAPP_IN':
      case 'WHATSAPP_OUT':
        return 'activity-item-card whatsapp';
      case 'EMAIL':
        return 'activity-item-card email';
      default:
        return 'activity-item-card call';
    }
  };

  if (loading) {
    return (
      <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
        <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="kpi-card skeleton" style={{ height: '120px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-subtle)', borderRadius: '12px' }} />
          ))}
        </div>
        <div className="grid-2" style={{ marginTop: '24px' }}>
          <div className="card skeleton" style={{ height: '300px', background: 'rgba(255,255,255,0.01)', borderRadius: '12px' }} />
          <div className="card skeleton" style={{ height: '300px', background: 'rgba(255,255,255,0.01)', borderRadius: '12px' }} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card" style={{ borderLeft: '4px solid var(--danger)', background: 'rgba(239,68,68,0.02)', margin: 'var(--space-md) 0' }}>
        <p style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-lg" style={{ animation: 'fadeIn 0.4s var(--ease-out) both' }}>
      
      {/* Toast Notification */}
      {toast && (
        <div className={`toast success`}>
          <Zap size={14} />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Simplified KPI Metrics Grid */}
      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        
        {/* Revenue Pipeline */}
        <div className="kpi-card green">
          <div className="flex justify-between items-start" style={{ width: '100%' }}>
            <div className="kpi-icon green">
              <DollarSign size={20} />
            </div>
            <div className="kpi-change up">
              ₹ INR
            </div>
          </div>
          <div style={{ marginTop: '12px' }}>
            <div className="kpi-value">{formatCurrency(animated.pipeline)}</div>
            <div className="kpi-label">Revenue Pipeline</div>
          </div>
          <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', marginTop: '16px', overflow: 'hidden' }}>
            <div style={{ width: '75%', height: '100%', background: 'var(--success)', borderRadius: '4px' }} />
          </div>
        </div>

        {/* Open Opportunities */}
        <div className="kpi-card purple">
          <div className="flex justify-between items-start" style={{ width: '100%' }}>
            <div className="kpi-icon purple">
              <Target size={20} />
            </div>
            <div className="kpi-change up">
              Active
            </div>
          </div>
          <div style={{ marginTop: '12px' }}>
            <div className="kpi-value">{animated.openOpps}</div>
            <div className="kpi-label">Open Opportunities</div>
          </div>
          <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', marginTop: '16px', overflow: 'hidden' }}>
            <div style={{ width: '60%', height: '100%', background: 'var(--accent-primary)', borderRadius: '4px' }} />
          </div>
        </div>

        {/* Today's Follow Ups */}
        <div className="kpi-card blue">
          <div className="flex justify-between items-start" style={{ width: '100%' }}>
            <div className="kpi-icon blue">
              <Clock size={20} />
            </div>
            <div className="kpi-change up" style={{ background: 'rgba(59,130,246,0.12)', color: 'var(--info)' }}>
              Tasks
            </div>
          </div>
          <div style={{ marginTop: '12px' }}>
            <div className="kpi-value">{animated.followUps}</div>
            <div className="kpi-label">Today's Follow Ups</div>
          </div>
          <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', marginTop: '16px', overflow: 'hidden' }}>
            <div style={{ width: '40%', height: '100%', background: 'var(--info)', borderRadius: '4px' }} />
          </div>
        </div>

        {/* Unread WhatsApp */}
        <div className="kpi-card green">
          <div className="flex justify-between items-start" style={{ width: '100%' }}>
            <div className="kpi-icon green" style={{ background: 'rgba(16,185,129,0.12)', color: 'var(--success)' }}>
              <MessageSquare size={20} />
            </div>
            <div className="kpi-change up">
              WhatsApp
            </div>
          </div>
          <div style={{ marginTop: '12px' }}>
            <div className="kpi-value">{animated.unreadWhatsApp}</div>
            <div className="kpi-label">Unread WhatsApp</div>
          </div>
          <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', marginTop: '16px', overflow: 'hidden' }}>
            <div style={{ width: '50%', height: '100%', background: 'var(--success)', borderRadius: '4px' }} />
          </div>
        </div>

      </div>

      {/* Quick AI Actions Strip */}
      <div className="card" style={{ padding: '16px 20px', borderRadius: '12px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.01)' }}>
        <div className="flex items-center gap-md flex-wrap">
          <div className="flex items-center gap-xs" style={{ color: 'var(--accent-primary-light)', fontSize: '0.8125rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <Zap size={14} />
            <span>Quick AI Actions:</span>
          </div>
          <div className="flex gap-sm flex-wrap">
            <button className="btn btn-sm btn-ghost" style={{ borderRadius: '8px', padding: '6px 12px', fontSize: '0.75rem' }} onClick={() => triggerAction('Qualify Bruce Wayne')}>
              Qualify Bruce Wayne
            </button>
            <button className="btn btn-sm btn-ghost" style={{ borderRadius: '8px', padding: '6px 12px', fontSize: '0.75rem' }} onClick={() => triggerAction('Review Server Rack proposal value')}>
              Review Rack Deal Value
            </button>
            <button className="btn btn-sm btn-ghost" style={{ borderRadius: '8px', padding: '6px 12px', fontSize: '0.75rem' }} onClick={() => triggerAction('Summarize Jane Smith emails')}>
              Summarize Jane Smith Communications
            </button>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Recent Conversations & AI Alerts */}
      <div className="grid-2">
        
        {/* Left Column: Recent Conversations */}
        <div className="card">
          <div className="card-header" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="flex items-center gap-sm">
              <Activity size={18} style={{ color: 'var(--accent-primary-light)' }} />
              <h3 className="card-title">Recent Conversations</h3>
            </div>
            <span className="card-subtitle">Timeline logs</span>
          </div>

          <div className="flex flex-col gap-sm">
            {metrics.recentActivity.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', padding: '16px 0' }}>No recent conversations logged.</p>
            ) : (
              metrics.recentActivity.map(act => (
                <div 
                  key={act.id} 
                  className={getActivityItemClass(act.type)}
                  style={{ display: 'flex', gap: '12px', padding: '12px', borderRadius: '12px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.01)' }}
                >
                  <div className={getTimelineIconClass(act.type)} style={{ width: '28px', height: '28px', fontSize: '10px', flexShrink: 0 }}>
                    {getTimelineIcon(act.type)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex justify-between items-center">
                      <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>{act.contactName}</span>
                      <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                        {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {act.content}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: AI Alerts */}
        <div className="card">
          <div className="card-header" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="flex items-center gap-sm">
              <ShieldAlert size={18} style={{ color: 'var(--warning)' }} />
              <h3 className="card-title">AI Alerts</h3>
            </div>
            <span className="card-subtitle">Operations & security log</span>
          </div>

          <div className="flex flex-col gap-sm">
            {metrics.recentAuditActions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', padding: '16px 0' }}>No alerts recorded.</p>
            ) : (
              metrics.recentAuditActions.map(audit => (
                <div 
                  key={audit.id} 
                  style={{ display: 'flex', gap: '12px', padding: '12px', borderRadius: '12px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.01)', borderLeft: '3px solid var(--warning)' }}
                >
                  <div className="audit-icon" style={{ width: '28px', height: '28px', fontSize: '12px', flexShrink: 0, background: 'rgba(245,158,11,0.08)', color: 'var(--warning)', margin: 0 }}>
                    🚨
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex justify-between items-center">
                      <span className="audit-action" style={{ fontSize: '0.75rem', color: 'var(--warning)', fontWeight: 600 }}>
                        {audit.action}
                      </span>
                      <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                        {new Date(audit.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {audit.details}
                    </p>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Operator: {audit.userName}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
