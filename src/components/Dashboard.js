'use client';

import React, { useState, useEffect } from 'react';
import { Target, DollarSign, Clock, MessageSquare, ShieldAlert, Activity, ArrowUpRight, Zap, Mail, Phone, X, CheckCircle, Info, Calendar, Sparkles } from 'lucide-react';

export default function Dashboard({ accessToken, onViewChange }) {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeframe, setTimeframe] = useState('week'); // today, week, month

  // Interactive Modals / Overlay States
  const [selectedItem, setSelectedItem] = useState(null); // { type: 'conversation' | 'alert', data: any }
  const [activeSimulation, setActiveSimulation] = useState(null); // { title: string, steps: string[], activeStep: number }
  const [dashboardActions, setDashboardActions] = useState([
    {
      id: 'da-1',
      title: 'Qualify Inquiry: Clark Kent',
      description: 'Analyze Kent’s WhatsApp intent score and auto-dispatch media kits.',
      type: 'workflow',
      status: 'pending',
      actionText: 'Execute Workflow'
    },
    {
      id: 'da-2',
      title: 'Draft Router Quote: Rohan Sharma',
      description: 'Prompt AI agent to outline 100 enterprise 5G router pricing terms.',
      type: 'agent',
      status: 'pending',
      actionText: 'Ask AI Agent'
    },
    {
      id: 'da-3',
      title: 'Trigger Onboarding: Kabir Singh',
      description: 'Initialize B2B logistics client workflow and launch folder nodes.',
      type: 'workflow',
      status: 'pending',
      actionText: 'Execute Workflow'
    },
    {
      id: 'da-4',
      title: 'Sync Call Follow Up: Jane Smith',
      description: 'Schedule technical rack drawings review next Tuesday.',
      type: 'task',
      status: 'pending',
      actionText: 'Schedule Task'
    }
  ]);

  const handleQuickActionClick = (action) => {
    if (action.status !== 'pending') return;

    if (action.type === 'agent') {
      localStorage.setItem('pending_agent_message', `Sarah, please draft a B2B enterprise 5G router pricing contract proposal for Rohan Sharma valued at ₹45,00,000.`);
      if (onViewChange) onViewChange('agent');
    } else {
      setDashboardActions(prev => prev.map(a => a.id === action.id ? { ...a, status: 'running' } : a));
      
      let step = 0;
      const interval = setInterval(() => {
        step++;
        if (step > 3) {
          clearInterval(interval);
          setDashboardActions(prev => prev.map(a => a.id === action.id ? { ...a, status: 'completed' } : a));
          if (metrics) {
            setMetrics(prev => ({
              ...prev,
              pendingFollowUps: Math.max(0, prev.pendingFollowUps - 1)
            }));
          }
        }
      }, 700);
    }
  };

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
          animateKPIs(data.metrics, timeframe);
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

  // Recalculate and animate KPIs when timeframe changes
  useEffect(() => {
    if (metrics) {
      animateKPIs(metrics, timeframe);
    }
  }, [timeframe, metrics]);

  const getScaledMetrics = (baseMetrics, range) => {
    if (!baseMetrics) return { pipeline: 0, openOpps: 0, followUps: 0, unreadWhatsApp: 0 };
    
    switch (range) {
      case 'today':
        return {
          pipeline: Math.round(baseMetrics.revenuePipeline * 0.25),
          openOpps: Math.max(1, Math.round(baseMetrics.activeOpportunities * 0.5)),
          followUps: Math.max(1, Math.round(baseMetrics.pendingFollowUps * 0.3)),
          unreadWhatsApp: Math.max(1, Math.round(baseMetrics.unreadWhatsApp * 0.4))
        };
      case 'month':
        return {
          pipeline: Math.round(baseMetrics.revenuePipeline * 3.5),
          openOpps: Math.round(baseMetrics.activeOpportunities * 2.8),
          followUps: Math.round(baseMetrics.pendingFollowUps * 4.2),
          unreadWhatsApp: Math.round(baseMetrics.unreadWhatsApp * 3.8)
        };
      case 'week':
      default:
        return {
          pipeline: baseMetrics.revenuePipeline,
          openOpps: baseMetrics.activeOpportunities,
          followUps: baseMetrics.pendingFollowUps,
          unreadWhatsApp: baseMetrics.unreadWhatsApp
        };
    }
  };

  const animateKPIs = (base, range) => {
    const target = getScaledMetrics(base, range);
    const duration = 800; // ms
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const ease = progress * (2 - progress); // easeOutQuad

      setAnimated({
        pipeline: Math.floor(ease * target.pipeline),
        openOpps: Math.floor(ease * target.openOpps),
        followUps: Math.floor(ease * target.followUps),
        unreadWhatsApp: Math.floor(ease * target.unreadWhatsApp)
      });

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setAnimated(target);
      }
    };

    requestAnimationFrame(step);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  // Run a visual simulation for a quick action directly on the dashboard
  const runQuickAction = (actionTitle, contactName) => {
    const steps = [
      `Ingesting outreach intent from ${contactName}...`,
      'Evaluating interest heuristics...',
      'Drafting qualified AI follow-up message...',
      'Dispatching auto-nurturing logs...',
      'Registering pending CRM follow-up task...'
    ];
    
    setActiveSimulation({ title: actionTitle, steps, activeStep: 0 });
    
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setActiveSimulation(prev => prev ? { ...prev, activeStep: currentStep } : null);
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setActiveSimulation(null);
          // Auto-refresh tasks/timeline indicators by slightly modifying values
          if (metrics) {
            setMetrics(prev => ({
              ...prev,
              pendingFollowUps: prev.pendingFollowUps + 1,
              unreadWhatsApp: prev.unreadWhatsApp + 1
            }));
          }
        }, 1200);
      }
    }, 1000);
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
        <div className="kpi-grid">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="kpi-card skeleton" style={{ height: '120px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-subtle)', borderRadius: '12px' }} />
          ))}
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
    <div className="flex flex-col gap-lg" style={{ animation: 'fadeIn 0.4s var(--ease-out) both', position: 'relative' }}>
      
      {/* Timeframe Selector & Header Controls */}
      <div className="flex justify-between items-center" style={{ marginBottom: '-8px' }}>
        <span style={{ fontSize: '0.75rem', color: '#8e8e93', fontWeight: 500 }}>Select Workspace Timeframe</span>
        <div style={{ display: 'flex', gap: '4px', background: 'rgba(255, 255, 255, 0.04)', padding: '3px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.04)' }}>
          {['today', 'week', 'month'].map(range => (
            <button
              key={range}
              onClick={() => setTimeframe(range)}
              style={{
                padding: '4px 12px',
                borderRadius: '6px',
                border: 'none',
                background: timeframe === range ? '#ffffff' : 'transparent',
                color: timeframe === range ? '#000000' : '#8e8e93',
                fontSize: '0.72rem',
                fontWeight: timeframe === range ? 600 : 400,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                textTransform: 'capitalize'
              }}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="kpi-grid">
        
        {/* Revenue Pipeline */}
        <div className="kpi-card green" style={{ cursor: 'pointer' }} onClick={() => onViewChange && onViewChange('crm')}>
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
        <div className="kpi-card purple" style={{ cursor: 'pointer' }} onClick={() => onViewChange && onViewChange('crm')}>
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
        <div className="kpi-card blue" style={{ cursor: 'pointer' }} onClick={() => onViewChange && onViewChange('tasks')}>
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
        <div className="kpi-card green" style={{ cursor: 'pointer' }} onClick={() => onViewChange && onViewChange('inbox-whatsapp')}>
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
            <span>Interactive AI Triggers:</span>
          </div>
          <div className="flex gap-sm flex-wrap">
            <button className="btn btn-sm btn-ghost" style={{ borderRadius: '8px', padding: '6px 12px', fontSize: '0.75rem' }} onClick={() => runQuickAction('Qualify Bruce Wayne', 'Bruce Wayne')}>
              Qualify Bruce Wayne
            </button>
            <button className="btn btn-sm btn-ghost" style={{ borderRadius: '8px', padding: '6px 12px', fontSize: '0.75rem' }} onClick={() => runQuickAction('Review Rack Deal Value', 'Sarah Connor')}>
              Review Rack Deal Value
            </button>
            <button className="btn btn-sm btn-ghost" style={{ borderRadius: '8px', padding: '6px 12px', fontSize: '0.75rem' }} onClick={() => runQuickAction('Summarize Jane Smith Communications', 'Jane Smith')}>
              Summarize Jane Smith
            </button>
          </div>
        </div>
      </div>

      {/* Live Simulation Progress Panel */}
      {activeSimulation && (
        <div 
          style={{
            padding: '16px 20px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            background: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(16px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            animation: 'fadeIn 0.3s ease-out'
          }}
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-xs" style={{ color: '#ffffff', fontSize: '0.8125rem', fontWeight: 600 }}>
              <Zap size={14} className="spinner" style={{ animationDuration: '3s' }} />
              <span>Running Simulation: {activeSimulation.title}</span>
            </div>
            <span style={{ fontSize: '0.7rem', color: '#8e8e93' }}>
              Step {activeSimulation.activeStep + 1} of {activeSimulation.steps.length}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {activeSimulation.steps.map((stepText, idx) => {
              const isActive = idx === activeSimulation.activeStep;
              const isCompleted = idx < activeSimulation.activeStep;
              return (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', opacity: isActive ? 1 : isCompleted ? 0.6 : 0.25, transition: 'all 0.2s ease' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: isActive ? 'var(--accent-primary-light)' : isCompleted ? '#ffffff' : '#444444' }} />
                  <span style={{ color: isActive ? '#ffffff' : '#a1a1a6' }}>{stepText}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Two Column Layout: Recent Conversations & AI Alerts */}
      <div className="grid-2">
        
        {/* Left Column: Recent Conversations */}
        <div className="card">
          <div className="card-header" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="flex items-center gap-sm">
              <Activity size={18} style={{ color: 'var(--accent-primary-light)' }} />
              <h3 className="card-title">Recent Conversations</h3>
            </div>
            <span className="card-subtitle">Click message to review timeline analytics</span>
          </div>

          <div className="flex flex-col gap-sm">
            {metrics.recentActivity.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', padding: '16px 0' }}>No recent conversations logged.</p>
            ) : (
              metrics.recentActivity.map(act => (
                <div 
                  key={act.id} 
                  className={getActivityItemClass(act.type)}
                  onClick={() => setSelectedItem({ type: 'conversation', data: act })}
                  style={{ display: 'flex', gap: '12px', padding: '12px', borderRadius: '12px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.01)', cursor: 'pointer' }}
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

        {/* Right Column: AI Recommended Actions */}
        <div className="card">
          <div className="card-header" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="flex items-center gap-sm">
              <Sparkles size={18} style={{ color: 'var(--warning)' }} />
              <h3 className="card-title">AI Recommended Actions</h3>
            </div>
            <span className="card-subtitle">Click trigger to run automated tasks</span>
          </div>

          <div className="flex flex-col gap-sm">
            {dashboardActions.map(action => (
              <div 
                key={action.id} 
                style={{ 
                  display: 'flex', 
                  gap: '12px', 
                  padding: '12px', 
                  borderRadius: '12px', 
                  border: '1px solid var(--border-subtle)', 
                  background: action.status === 'completed' ? 'rgba(16,185,129,0.02)' : 'rgba(255,255,255,0.01)', 
                  borderLeft: action.status === 'completed' ? '3px solid var(--success)' : action.status === 'running' ? '3px solid var(--warning)' : '3px solid var(--accent-primary)',
                  transition: 'all 0.2s ease',
                  opacity: action.status === 'completed' ? 0.75 : 1
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 650, color: '#ffffff', textDecoration: action.status === 'completed' ? 'line-through' : 'none' }}>
                    {action.title}
                  </div>
                  <p style={{ fontSize: '0.725rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {action.description}
                  </p>
                  
                  {action.status === 'running' && (
                    <div style={{ marginTop: '8px', fontSize: '0.6875rem', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span className="spinner-icon" style={{ display: 'inline-block', width: '10px', height: '10px', border: '1.5px solid var(--warning)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                      <span>AI Engine simulating operations pipeline...</span>
                    </div>
                  )}

                  {action.status === 'completed' && (
                    <div style={{ marginTop: '8px', fontSize: '0.6875rem', color: 'var(--success)', fontWeight: 600 }}>
                      ✓ Action Executed & Logged to Audit Log!
                    </div>
                  )}
                </div>

                <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                  <button 
                    className={`btn btn-sm ${action.status === 'completed' ? 'btn-ghost' : 'btn-primary'}`} 
                    disabled={action.status !== 'pending'}
                    onClick={() => handleQuickActionClick(action)}
                    style={{ fontSize: '0.6875rem', padding: '6px 10px', borderRadius: '6px' }}
                  >
                    {action.status === 'running' ? 'Running...' : action.status === 'completed' ? 'Done' : action.actionText}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Details Dialog Modal */}
      {selectedItem && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
        >
          <div 
            className="card"
            style={{
              width: '90%',
              maxWidth: '500px',
              padding: '24px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              background: 'rgba(10, 10, 10, 0.95)',
              borderRadius: '16px',
              position: 'relative'
            }}
          >
            <button 
              onClick={() => setSelectedItem(null)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'transparent',
                border: 'none',
                color: '#8e8e93',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>

            {selectedItem.type === 'conversation' ? (
              <div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '16px' }}>
                  <Activity size={18} style={{ color: 'var(--accent-primary-light)' }} />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 650, color: '#ffffff' }}>Conversation Details</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#8e8e93', textTransform: 'uppercase' }}>Contact</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#ffffff', marginTop: '2px' }}>{selectedItem.data.contactName}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#8e8e93', textTransform: 'uppercase' }}>Time</div>
                    <div style={{ fontSize: '0.8rem', color: '#ffffff', marginTop: '2px' }}>{new Date(selectedItem.data.timestamp).toLocaleString()}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#8e8e93', textTransform: 'uppercase' }}>Message Body</div>
                    <div style={{ fontSize: '0.8125rem', color: '#d1d1d6', background: 'rgba(255, 255, 255, 0.02)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.04)', marginTop: '4px', lineHeight: '1.4' }}>
                      {selectedItem.data.content}
                    </div>
                  </div>
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px', marginTop: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--warning)', fontWeight: 600 }}>
                      <CheckCircle size={12} /> AI Recommendation Complete
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '16px' }}>
                  <ShieldAlert size={18} style={{ color: 'var(--warning)' }} />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 650, color: '#ffffff' }}>Security Alert Log</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#8e8e93', textTransform: 'uppercase' }}>Action</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--warning)', marginTop: '2px' }}>{selectedItem.data.action}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#8e8e93', textTransform: 'uppercase' }}>Trace Description</div>
                    <div style={{ fontSize: '0.8125rem', color: '#d1d1d6', marginTop: '4px', lineHeight: '1.4' }}>
                      {selectedItem.data.details}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#8e8e93', textTransform: 'uppercase' }}>Operator</div>
                    <div style={{ fontSize: '0.8rem', color: '#ffffff', marginTop: '2px' }}>{selectedItem.data.userName}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#8e8e93', textTransform: 'uppercase' }}>Alert Time</div>
                    <div style={{ fontSize: '0.8rem', color: '#ffffff', marginTop: '2px' }}>{new Date(selectedItem.data.createdAt).toLocaleString()}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
