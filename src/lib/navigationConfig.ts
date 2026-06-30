export interface NavigationItem {
  key: string;
  label: string;
  parentKey?: string;
  children?: NavigationItem[];
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    key: 'agent',
    label: 'AI Agent'
  },
  {
    key: 'dashboard',
    label: 'Dashboard'
  },
  {
    key: 'crm',
    label: 'CRM',
    children: [
      { key: 'crm-contacts', label: 'Contacts', parentKey: 'crm' },
      { key: 'crm-companies', label: 'Companies', parentKey: 'crm' },
      { key: 'crm-leads', label: 'Leads', parentKey: 'crm' },
      { key: 'crm-opportunities', label: 'Opportunities', parentKey: 'crm' },
      { key: 'crm-pipeline', label: 'Pipeline', parentKey: 'crm' }
    ]
  },
  {
    key: 'inbox',
    label: 'Unified Inbox',
    children: [
      { key: 'inbox-whatsapp', label: 'WhatsApp', parentKey: 'inbox' },
      { key: 'inbox-email', label: 'Email', parentKey: 'inbox' },
      { key: 'inbox-calls', label: 'Call Logs', parentKey: 'inbox' }
    ]
  },
  {
    key: 'workflows',
    label: 'Workflow Automation'
  },
  {
    key: 'tasks',
    label: 'Tasks'
  },
  {
    key: 'calendar',
    label: 'Calendar'
  },
  {
    key: 'ai-actions',
    label: 'AI Actions'
  },
  {
    key: 'analytics',
    label: 'Analytics'
  },
  {
    key: 'reports',
    label: 'Reports'
  },
  {
    key: 'documents',
    label: 'Documents'
  },
  {
    key: 'knowledge-base',
    label: 'Knowledge Base'
  },
  {
    key: 'notifications',
    label: 'Notifications'
  },
  {
    key: 'audit',
    label: 'Audit Logs'
  },
  {
    key: 'activity-timeline',
    label: 'Activity Timeline'
  },
  {
    key: 'administration',
    label: 'Administration',
    children: [
      { key: 'admin-team', label: 'Team Management', parentKey: 'administration' },
      { key: 'admin-users', label: 'User Management', parentKey: 'administration' },
      { key: 'admin-roles', label: 'Roles & Permissions', parentKey: 'administration' },
      { key: 'admin-keys', label: 'API Keys', parentKey: 'administration' },
      { key: 'admin-integrations', label: 'Integrations', parentKey: 'administration' }
    ]
  },
  {
    key: 'billing',
    label: 'Billing'
  },
  {
    key: 'settings',
    label: 'Settings'
  }
];

// Flat list of all items (including subpages) for easy searching and direct index lookup
export const ALL_SECTIONS: NavigationItem[] = (() => {
  const list: NavigationItem[] = [];
  NAVIGATION_ITEMS.forEach(item => {
    list.push(item);
    if (item.children) {
      list.push(...item.children);
    }
  });
  return list;
})();
