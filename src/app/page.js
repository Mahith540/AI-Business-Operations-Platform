'use client';

import { useState, useEffect } from 'react';
import { LogOut } from 'lucide-react';
import Dashboard from '../components/Dashboard';
import AIAgentChat from '../components/AIAgentChat';
import CRM from '../components/CRM';
import UnifiedInbox from '../components/UnifiedInbox';
import WorkflowSimulator from '../components/WorkflowSimulator';
import AuditLogs from '../components/AuditLogs';
import OnboardingModal from '../components/OnboardingModal';
import NavigationWheel from '../components/NavigationWheel';
import PlaceholderView from '../components/PlaceholderView';
import Tasks from '../components/Tasks';
import Calendar from '../components/Calendar';
import AIActions from '../components/AIActions';

const PAGE_META = {
  agent: { title: 'AI Agent', subtitle: 'Chat with DareX — your intelligent business assistant' },
  dashboard: { title: 'Dashboard', subtitle: 'Your business at a glance' },
  crm: { title: 'CRM Panel', subtitle: 'Overview of contacts and deals' },
  'crm-contacts': { title: 'Contacts Directory', subtitle: 'Manage customer relations' },
  'crm-companies': { title: 'Companies Directory', subtitle: 'Enterprise business accounts' },
  'crm-leads': { title: 'Leads Intake', subtitle: 'Pipeline acquisition and scoring' },
  'crm-opportunities': { title: 'Deals & Opportunities', subtitle: 'Track potential sales and negotiations' },
  'crm-pipeline': { title: 'Pipeline Visualizer', subtitle: 'Sales stage progression' },
  inbox: { title: 'Unified Inbox', subtitle: 'All your communications in one place' },
  'inbox-whatsapp': { title: 'WhatsApp Communications', subtitle: 'Meta sandbox chat logs' },
  'inbox-email': { title: 'Email Timeline', subtitle: 'Logged mail logs' },
  'inbox-calls': { title: 'Voice Call Logs', subtitle: 'Telephony transcription summaries' },
  workflows: { title: 'Workflows', subtitle: 'Automate your business processes' },
  tasks: { title: 'Tasks Management', subtitle: 'Pending actions and follow ups' },
  calendar: { title: 'Interactive Calendar', subtitle: 'Upcoming events and client calls' },
  'ai-actions': { title: 'AI Actions Registry', subtitle: 'System triggers and scheduled tasks' },
  analytics: { title: 'Business Analytics', subtitle: 'Performance charts and metrics' },
  reports: { title: 'Reports Center', subtitle: 'Exportable data logs and briefs' },
  documents: { title: 'Document Cloud', subtitle: 'Centralized pdfs and files store' },
  'knowledge-base': { title: 'Knowledge Base', subtitle: 'Source information and references' },
  notifications: { title: 'Notifications Center', subtitle: 'System updates and alerts' },
  audit: { title: 'Audit Trail', subtitle: 'Security and compliance trail' },
  'activity-timeline': { title: 'System Activity Timeline', subtitle: 'Operations event logs' },
  'admin-team': { title: 'Team Management', subtitle: 'Manage organization workspace members' },
  'admin-users': { title: 'User Management', subtitle: 'Tenant permissions and profiles' },
  'admin-roles': { title: 'Roles & Permissions', subtitle: 'Workspace role policies' },
  'admin-keys': { title: 'API Keys Management', subtitle: 'Meta verify tokens and security keys' },
  'admin-integrations': { title: 'Integrations Hub', subtitle: 'Manage external webhooks and services' },
  billing: { title: 'Subscription & Billing', subtitle: 'Invoice history and platform plans' },
  settings: { title: 'Platform Settings', subtitle: 'Global configurations and controls' }
};

export default function HomePage() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [loading, setLoading] = useState(true);

  // Initialize and load saved state from localStorage
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    setAccessToken(token);

    const savedView = localStorage.getItem('current_view');
    if (savedView) {
      setCurrentView(savedView);
    }

    const fetchUser = async () => {
      try {
        const res = await fetch('/api/user', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          localStorage.removeItem('access_token');
          window.location.href = '/login';
          return;
        }
        const data = await res.json();
        setUser(data.user || data);
        setTenant(data.tenant || null);

        if (!localStorage.getItem('onboarded')) {
          setShowOnboarding(true);
        }
      } catch {
        localStorage.removeItem('access_token');
        window.location.href = '/login';
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleViewChange = (newView) => {
    setCurrentView(newView);
    localStorage.setItem('current_view', newView);
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('onboarded');
    localStorage.removeItem('current_view');
    window.location.href = '/login';
  };

  if (loading) {
    return (
      <div
        className="login-page"
        style={{ flexDirection: 'column', gap: 'var(--space-md)' }}
      >
        <div className="spinner" style={{ width: 32, height: 32 }} />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          Loading DareXAI...
        </p>
      </div>
    );
  }

  const meta = PAGE_META[currentView] || { title: 'AI Module', subtitle: 'Platform Subsystem' };
  const userInitial =
    user?.name?.[0]?.toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    'U';

  return (
    <>
      {showOnboarding && (
        <OnboardingModal
          onComplete={() => setShowOnboarding(false)}
          tenant={tenant}
        />
      )}

      <div className="app-shell">
        {/* Left Side Circular Navigation Wheel */}
        <NavigationWheel currentView={currentView} onViewChange={handleViewChange} />

        {/* Minimal User Logout controls overlay (Top Right) */}
        <div 
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: 'rgba(0, 0, 0, 0.65)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            padding: '8px 12px',
            borderRadius: '20px',
            backdropFilter: 'blur(12px)'
          }}
        >
          <div 
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              background: '#ffffff',
              color: '#000000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 700
            }}
          >
            {userInitial}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#a1a1a6', fontWeight: 500 }}>
            {tenant?.name || 'Acme Corp'}
          </span>
          <button 
            onClick={handleLogout} 
            title="Logout"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#8e8e93',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '2px'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#8e8e93'}
          >
            <LogOut size={14} />
          </button>
        </div>

        {/* Main Content Pane */}
        <main className="main-content" style={{ marginLeft: '260px', padding: '40px 60px' }}>
          <div className="page-header" style={{ marginBottom: '32px' }}>
            <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="page-header-gradient" style={{ background: 'linear-gradient(to right, #ffffff, #888888)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {meta.title}
              </span>
            </h1>
            <p style={{ color: '#8e8e93', marginTop: '4px' }}>{meta.subtitle}</p>
          </div>

          {/* Render target views dynamically */}
          {currentView === 'dashboard' && (
            <Dashboard accessToken={accessToken} onViewChange={handleViewChange} />
          )}
          {currentView === 'agent' && (
            <AIAgentChat accessToken={accessToken} user={user} />
          )}
          
          {/* CRM Views */}
          {currentView === 'crm' && (
            <CRM accessToken={accessToken} initialTab="contacts" />
          )}
          {currentView === 'crm-contacts' && (
            <CRM accessToken={accessToken} initialTab="contacts" />
          )}
          {currentView === 'crm-opportunities' && (
            <CRM accessToken={accessToken} initialTab="opportunities" />
          )}

          {/* Inbox Views */}
          {currentView === 'inbox' && (
            <UnifiedInbox accessToken={accessToken} />
          )}
          {currentView === 'inbox-whatsapp' && (
            <UnifiedInbox accessToken={accessToken} initialChannel="WHATSAPP" />
          )}
          {currentView === 'inbox-email' && (
            <UnifiedInbox accessToken={accessToken} initialChannel="EMAIL" />
          )}
          {currentView === 'inbox-calls' && (
            <UnifiedInbox accessToken={accessToken} initialChannel="CALL" />
          )}

          {/* Workflows */}
          {currentView === 'workflows' && (
            <WorkflowSimulator accessToken={accessToken} />
          )}
          
          {/* Audit Logs */}
          {currentView === 'audit' && (
            <AuditLogs accessToken={accessToken} />
          )}

          {/* Tasks */}
          {currentView === 'tasks' && (
            <Tasks accessToken={accessToken} />
          )}

          {/* Calendar */}
          {currentView === 'calendar' && (
            <Calendar accessToken={accessToken} />
          )}

          {/* AI Actions */}
          {currentView === 'ai-actions' && (
            <AIActions />
          )}

          {/* Modular Placeholders for Remaining Subpages */}
          {![
            'dashboard', 'agent', 'crm', 'crm-contacts', 'crm-opportunities', 
            'inbox', 'inbox-whatsapp', 'inbox-email', 'inbox-calls', 'workflows', 'audit', 'tasks', 'calendar', 'ai-actions'
          ].includes(currentView) && (
            <PlaceholderView title={meta.title} subtitle={meta.subtitle} sectionKey={currentView} />
          )}
        </main>
      </div>
    </>
  );
}
