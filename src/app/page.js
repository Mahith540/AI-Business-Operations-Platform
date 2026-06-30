'use client';

import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Bot,
  Users,
  Inbox,
  Workflow,
  Shield,
  LogOut,
} from 'lucide-react';
import Dashboard from '../components/Dashboard';
import AIAgentChat from '../components/AIAgentChat';
import CRM from '../components/CRM';
import UnifiedInbox from '../components/UnifiedInbox';
import WorkflowSimulator from '../components/WorkflowSimulator';
import AuditLogs from '../components/AuditLogs';
import OnboardingModal from '../components/OnboardingModal';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'agent', label: 'AI Agent', icon: Bot },
  { key: 'crm', label: 'CRM', icon: Users },
  { key: 'inbox', label: 'Inbox', icon: Inbox, badge: 3 },
  { key: 'workflows', label: 'Workflows', icon: Workflow },
  { key: 'audit', label: 'Audit Log', icon: Shield },
];

const PAGE_META = {
  dashboard: { title: 'Dashboard', subtitle: 'Your business at a glance' },
  agent: { title: 'AI Agent', subtitle: 'Chat with DareX — your intelligent business assistant' },
  crm: { title: 'CRM', subtitle: 'Manage contacts and opportunities' },
  inbox: { title: 'Unified Inbox', subtitle: 'All your communications in one place' },
  workflows: { title: 'Workflows', subtitle: 'Automate your business processes' },
  audit: { title: 'Audit Log', subtitle: 'Security and compliance trail' },
};

export default function HomePage() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    setAccessToken(token);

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

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('onboarded');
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

  const meta = PAGE_META[currentView] || {};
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
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-brand">
            <div className="sidebar-brand-icon">🤖</div>
            <div className="sidebar-brand-text">
              <h2>DareXAI</h2>
              <span>AI Operations</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            <div className="sidebar-section-label">MAIN</div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.key}
                  className={`sidebar-item ${
                    currentView === item.key ? 'active' : ''
                  }`}
                  onClick={() => setCurrentView(item.key)}
                >
                  <span className="sidebar-item-icon">
                    <Icon size={20} />
                  </span>
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="sidebar-badge">{item.badge}</span>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="sidebar-user">
            <div className="sidebar-avatar">{userInitial}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">
                {user?.name || user?.email || 'User'}
              </div>
              <div className="sidebar-user-tenant">
                {tenant?.name || tenant?.businessName || 'DareXAI'}
              </div>
            </div>
            <button className="btn-icon" onClick={handleLogout} title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          <div className="page-header">
            <h1>
              {meta.title?.split(' ').map((word, i) =>
                i === 0 ? (
                  <span key={i} className="page-header-gradient">
                    {word}{' '}
                  </span>
                ) : (
                  <span key={i}>{word} </span>
                )
              )}
            </h1>
            <p>{meta.subtitle}</p>
          </div>

          {currentView === 'dashboard' && (
            <Dashboard accessToken={accessToken} />
          )}
          {currentView === 'agent' && (
            <AIAgentChat accessToken={accessToken} user={user} />
          )}
          {currentView === 'crm' && <CRM accessToken={accessToken} />}
          {currentView === 'inbox' && (
            <UnifiedInbox accessToken={accessToken} />
          )}
          {currentView === 'workflows' && (
            <WorkflowSimulator accessToken={accessToken} />
          )}
          {currentView === 'audit' && (
            <AuditLogs accessToken={accessToken} />
          )}
        </main>
      </div>
    </>
  );
}
