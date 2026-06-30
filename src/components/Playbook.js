'use client';

import React from 'react';
import { BookOpen, Bot, Users, Inbox, Workflow, Shield, Sparkles, CheckCircle2, Mic, Play, HelpCircle, HardDrive } from 'lucide-react';

export default function Playbook() {
  return (
    <div className="flex flex-col gap-lg" style={{ animation: 'fadeIn 0.5s ease-out', maxWidth: '1000px' }}>
      
      {/* Platform Intro Card */}
      <div className="card" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.05) 0%, rgba(59,130,246,0.05) 100%)', border: '1px solid rgba(124,58,237,0.15)' }}>
        <div className="flex items-start gap-md">
          <div className="kpi-icon purple" style={{ width: '48px', height: '48px', fontSize: '20px', flexShrink: 0 }}>
            <BookOpen size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
              Welcome to the DareXAI Playbook
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              DareXAI is an intelligent business operations assistant designed to replace traditional static dashboards. It connects your CRM databases, unified communications (WhatsApp/Emails), and automated workflows into a single conversational interface operated by an AI Agent.
            </p>
          </div>
        </div>
      </div>

      {/* Grid of Platform Modules */}
      <div className="grid-2">
        
        {/* Step-by-Step Interactive Guide */}
        <div className="card flex flex-col gap-md">
          <div className="card-header">
            <h3 className="card-title flex items-center gap-xs">
              <Play size={18} style={{ color: 'var(--success)' }} /> How to Test & Demo the Platform
            </h3>
            <span className="card-subtitle">Quick-start play-by-play checklist</span>
          </div>

          <div className="flex flex-col gap-md" style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            <div className="flex gap-sm items-start" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
              <div className="status-badge lead" style={{ width: '22px', height: '22px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', flexShrink: 0, fontWeight: 700 }}>1</div>
              <div>
                <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>Check Dashboard Metrics</h4>
                <p>Start on the <strong>Operations Dashboard</strong> tab to view live KPIs. These represent aggregate values of your CRM contact database and opportunities pipeline.</p>
              </div>
            </div>

            <div className="flex gap-sm items-start" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
              <div className="status-badge lead" style={{ width: '22px', height: '22px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', flexShrink: 0, fontWeight: 700 }}>2</div>
              <div>
                <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>Interact with the AI Assistant (Voice + Text)</h4>
                <p>Go to the <strong>AI Operations Agent</strong> tab. Ask the agent: <em>"Follow up with John Doe"</em> or click the microphone to dictate your speech. Watch it run tools and show its reasoning logs.</p>
              </div>
            </div>

            <div className="flex gap-sm items-start" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
              <div className="status-badge lead" style={{ width: '22px', height: '22px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', flexShrink: 0, fontWeight: 700 }}>3</div>
              <div>
                <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>Test Workflow Automation Decisions</h4>
                <p>Go to the <strong>Automation Workflows</strong> tab. Send a low-intent message like <em>"hi"</em> and a high-intent message like <em>"I want to buy 10 racks now"</em>. Compare how the pipeline either bypasses (skips) or executes follow-up tasks.</p>
              </div>
            </div>

            <div className="flex gap-sm items-start" style={{ paddingBottom: '4px' }}>
              <div className="status-badge lead" style={{ width: '22px', height: '22px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', flexShrink: 0, fontWeight: 700 }}>4</div>
              <div>
                <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>Compose Outbound timeline replies</h4>
                <p>Go to the <strong>Unified Inbox</strong> tab, click a contact, type a message in the bottom composer, and select a channel (WhatsApp/Email) to log it and update the AI insights.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Explanations */}
        <div className="card flex flex-col gap-md">
          <div className="card-header">
            <h3 className="card-title flex items-center gap-xs">
              <HelpCircle size={18} style={{ color: 'var(--accent-primary-light)' }} /> Platform Architecture Key Features
            </h3>
            <span className="card-subtitle">What is under the hood</span>
          </div>

          <div className="flex flex-col gap-sm">
            <div className="flex gap-md items-start" style={{ padding: '8px 0' }}>
              <div className="kpi-icon purple" style={{ width: '32px', height: '32px', fontSize: '14px', margin: 0, flexShrink: 0 }}>
                <Bot size={16} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Generative AI Agent Loop</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Operates a ReAct decision loop. It reads database records, schedules reminders, and sends WhatsApp messages by executing back-end tools dynamically.</p>
              </div>
            </div>

            <div className="flex gap-md items-start" style={{ padding: '8px 0' }}>
              <div className="kpi-icon green" style={{ width: '32px', height: '32px', fontSize: '14px', margin: 0, flexShrink: 0 }}>
                <Users size={16} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.8125rem', fontWeight: 600 }}>CRM Opportunity Intelligence</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Calculates deal priorities and outputs an <strong>"AI Suggested Next Best Action"</strong> badge inside opportunities tables based on pipeline metrics.</p>
              </div>
            </div>

            <div className="flex gap-md items-start" style={{ padding: '8px 0' }}>
              <div className="kpi-icon blue" style={{ width: '32px', height: '32px', fontSize: '14px', margin: 0, flexShrink: 0 }}>
                <Inbox size={16} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Unified Inbox Tagger</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Analyzes conversation logs for semantic sentiment (Positive, Negative, Neutral) and intent tags (Buying, Query, Complaint) to group threads.</p>
              </div>
            </div>

            <div className="flex gap-md items-start" style={{ padding: '8px 0' }}>
              <div className="kpi-icon rose" style={{ width: '32px', height: '32px', fontSize: '14px', margin: 0, flexShrink: 0 }}>
                <Shield size={16} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Multi-Tenant Isolation & Audit Trail</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Filters all requests by tenant context. Tracks login attempts, tool executions, and workflow completions inside the centralized security ledger.</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* System Status Indicators */}
      <div className="card">
        <div className="card-header" style={{ marginBottom: 'var(--space-md)' }}>
          <h3 className="card-title flex items-center gap-xs">
            <HardDrive size={18} style={{ color: 'var(--accent-primary-light)' }} /> Platform Environment Connectivity
          </h3>
        </div>
        <div className="grid-4" style={{ gap: 'var(--space-md)' }}>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Database Engine</div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--success)' }}>SQLite Active</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>ORM Layer</div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--success)' }}>Prisma Client</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>AI Assist Mode</div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--warning)' }}>Semantic Mock Fallback</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Voice Engine API</div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--success)' }}>WebSpeech Ready</div>
          </div>
        </div>
      </div>

    </div>
  );
}
