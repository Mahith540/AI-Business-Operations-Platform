'use client';

import React, { useState, useEffect } from 'react';
import { Users, Target, Search, Plus, Sparkles } from 'lucide-react';

export default function CRM({ accessToken, initialTab }) {
  const [activeTab, setActiveTab] = useState(initialTab || 'contacts');
  const [contacts, setContacts] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  
  // Inline contact form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', email: '', phone: '' });
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Inline opportunity form
  const [showOppForm, setShowOppForm] = useState(false);
  const [newOpp, setNewOpp] = useState({ title: '', value: '', status: 'LEAD', contactId: '', nextBestAction: '' });
  const [oppFormError, setOppFormError] = useState(null);
  const [isOppSubmitting, setIsOppSubmitting] = useState(false);

  useEffect(() => {
    fetchCRMData();
  }, [accessToken, activeTab]);

  async function fetchCRMData() {
    try {
      setLoading(true);
      if (activeTab === 'contacts') {
        const res = await fetch('/api/contacts', {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        const data = await res.json();
        if (data.success) setContacts(data.contacts);
      } else {
        const [oppsRes, contactsRes] = await Promise.all([
          fetch('/api/opportunities', { headers: { 'Authorization': `Bearer ${accessToken}` } }),
          fetch('/api/contacts', { headers: { 'Authorization': `Bearer ${accessToken}` } })
        ]);
        const oppsData = await oppsRes.json();
        const contactsData = await contactsRes.json();

        if (oppsData.success) setOpportunities(oppsData.opportunities);
        if (contactsData.success) {
          setContacts(contactsData.contacts);
          if (contactsData.contacts.length > 0 && !newOpp.contactId) {
            setNewOpp(prev => ({ ...prev, contactId: contactsData.contacts[0].id }));
          }
        }
      }
    } catch (err) {
      console.error('CRM fetch failed:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleAddContact = async (e) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newContact)
      });
      const data = await res.json();

      if (data.success) {
        setContacts([...contacts, { ...data.contact, opportunityCount: 0, pendingTasksCount: 0 }]);
        setNewContact({ name: '', email: '', phone: '' });
        setShowAddForm(false);
      } else {
        setFormError(data.error || 'Failed to create contact');
      }
    } catch (err) {
      setFormError('Connection issue creating contact');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddOpportunity = async (e) => {
    e.preventDefault();
    setOppFormError(null);
    setIsOppSubmitting(true);

    try {
      const res = await fetch('/api/opportunities', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newOpp)
      });
      const data = await res.json();

      if (data.success) {
        // Find name of contact
        const matchedContact = contacts.find(c => c.id === newOpp.contactId);
        setOpportunities([
          {
            ...data.opportunity,
            contact: { name: matchedContact ? matchedContact.name : 'Unknown' }
          },
          ...opportunities
        ]);
        setNewOpp({ title: '', value: '', status: 'LEAD', contactId: contacts[0]?.id || '', nextBestAction: '' });
        setShowOppForm(false);
      } else {
        setOppFormError(data.error || 'Failed to create opportunity');
      }
    } catch (err) {
      setOppFormError('Connection issue creating opportunity');
    } finally {
      setIsOppSubmitting(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const getStatusClass = (status) => {
    switch (status.toUpperCase()) {
      case 'LEAD': return 'status-badge lead';
      case 'CONTACTED': return 'status-badge contacted';
      case 'QUALIFIED': return 'status-badge qualified';
      case 'WON': return 'status-badge won';
      case 'LOST': return 'status-badge lost';
      default: return 'status-badge lead';
    }
  };

  const filteredContacts = contacts.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  return (
    <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
      {/* Navigation tabs */}
      <div className="tabs">
        <button className={`tab ${activeTab === 'contacts' ? 'active' : ''}`} onClick={() => setActiveTab('contacts')}>
          <span className="flex items-center gap-sm">
            <Users size={14} /> Contacts Ledger
          </span>
        </button>
        <button className={`tab ${activeTab === 'opportunities' ? 'active' : ''}`} onClick={() => setActiveTab('opportunities')}>
          <span className="flex items-center gap-sm">
            <Target size={14} /> Pipeline Deals
          </span>
        </button>
      </div>

      {activeTab === 'contacts' && (
        <div className="flex flex-col gap-md">
          {/* Controls Bar */}
          <div className="flex justify-between items-center flex-wrap gap-md">
            <div className="search-input">
              <Search size={16} style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search name, email, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
              <Plus size={16} /> Create Contact
            </button>
          </div>

          {/* Inline Addition Card */}
          {showAddForm && (
            <form className="card" onSubmit={handleAddContact} style={{ padding: 'var(--space-lg)', animation: 'fadeSlideUp 0.3s ease-out' }}>
              <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 'var(--space-md)' }}>New Customer Account</h4>
              <div className="grid-3" style={{ marginBottom: 'var(--space-md)' }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="E.g., John Doe"
                    value={newContact.name}
                    onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="john@example.com"
                    value={newContact.email}
                    onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="+15550100"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    required
                  />
                </div>
              </div>

              {formError && <p style={{ color: 'var(--danger)', fontSize: '0.8125rem', marginBottom: 'var(--space-md)' }}>{formError}</p>}

              <div className="flex gap-sm">
                <button type="submit" className="btn btn-primary btn-sm" disabled={isSubmitting}>
                  {isSubmitting ? 'Adding...' : 'Save Contact'}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAddForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Table */}
          {loading ? (
            <div className="data-table-container skeleton" style={{ height: '300px' }} />
          ) : (
            <div className="data-table-container">
              {filteredContacts.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">👥</div>
                  <h3 className="empty-state-title">No Contacts Found</h3>
                  <p className="empty-state-text">Add your first business contact or search another term.</p>
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Customer Name</th>
                      <th>Email Address</th>
                      <th>Phone Number</th>
                      <th>Open Deals</th>
                      <th>Pending Tasks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContacts.map(c => (
                      <tr key={c.id}>
                        <td>
                          <div className="flex items-center gap-sm" style={{ fontWeight: 600 }}>
                            <div className="sidebar-avatar" style={{ width: '28px', height: '28px', fontSize: '10px' }}>
                              {c.name.charAt(0)}
                            </div>
                            {c.name}
                          </div>
                        </td>
                        <td>{c.email}</td>
                        <td>{c.phone}</td>
                        <td>
                          <span className="status-badge lead" style={{ fontSize: '0.6875rem' }}>
                            {c.opportunityCount} active
                          </span>
                        </td>
                        <td>
                          <span className="status-badge contacted" style={{ fontSize: '0.6875rem' }}>
                            {c.pendingTasksCount} pending
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'opportunities' && (
        <div className="flex flex-col gap-md">
          {/* Controls Bar */}
          <div className="flex justify-end items-center gap-md">
            <button className="btn btn-primary" onClick={() => setShowOppForm(!showOppForm)}>
              <Plus size={16} /> Create Opportunity
            </button>
          </div>

          {/* Inline Opportunity Form */}
          {showOppForm && (
            <form className="card" onSubmit={handleAddOpportunity} style={{ padding: 'var(--space-lg)', animation: 'fadeSlideUp 0.3s ease-out' }}>
              <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 'var(--space-md)' }}>New B2B Pipeline Deal</h4>
              <div className="grid-3" style={{ marginBottom: 'var(--space-md)' }}>
                <div className="form-group">
                  <label className="form-label">Deal Title</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="E.g., 10x Server Rack Deal"
                    value={newOpp.title}
                    onChange={(e) => setNewOpp({ ...newOpp, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Monetary Value ($)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="E.g., 50000"
                    value={newOpp.value}
                    onChange={(e) => setNewOpp({ ...newOpp, value: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Associated Contact</label>
                  <select
                    className="form-select"
                    value={newOpp.contactId}
                    onChange={(e) => setNewOpp({ ...newOpp, contactId: e.target.value })}
                    required
                  >
                    {contacts.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid-2" style={{ marginBottom: 'var(--space-md)' }}>
                <div className="form-group">
                  <label className="form-label">Pipeline Status</label>
                  <select
                    className="form-select"
                    value={newOpp.status}
                    onChange={(e) => setNewOpp({ ...newOpp, status: e.target.value })}
                  >
                    <option value="LEAD">LEAD</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="QUALIFIED">QUALIFIED</option>
                    <option value="WON">WON</option>
                    <option value="LOST">LOST</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">AI Generated Next Best Action</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="E.g., Schedule deep-dive proposal review next Monday."
                    value={newOpp.nextBestAction}
                    onChange={(e) => setNewOpp({ ...newOpp, nextBestAction: e.target.value })}
                  />
                </div>
              </div>

              {oppFormError && <p style={{ color: 'var(--danger)', fontSize: '0.8125rem', marginBottom: 'var(--space-md)' }}>{oppFormError}</p>}

              <div className="flex gap-sm">
                <button type="submit" className="btn btn-primary btn-sm" disabled={isOppSubmitting}>
                  {isOppSubmitting ? 'Creating...' : 'Save Opportunity'}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowOppForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Table */}
          {loading ? (
            <div className="data-table-container skeleton" style={{ height: '300px' }} />
          ) : (
            <div className="data-table-container">
              {opportunities.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">🎯</div>
                  <h3 className="empty-state-title">No Opportunities Listed</h3>
                  <p className="empty-state-text">Create custom deals through the AI Chat Agent or directly in this tab to begin tracking your sales pipeline.</p>
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Deal Title</th>
                      <th>Customer</th>
                      <th>Value</th>
                      <th>Status</th>
                      <th>AI Suggested Next Best Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {opportunities.map(opp => (
                      <tr key={opp.id}>
                        <td style={{ fontWeight: 600 }}>{opp.title}</td>
                        <td>{opp.contact?.name}</td>
                        <td style={{ fontWeight: 700, color: 'var(--success)' }}>{formatCurrency(opp.value)}</td>
                        <td>
                          <span className={getStatusClass(opp.status)}>
                            {opp.status}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center gap-sm" style={{ fontSize: '0.8125rem', color: 'var(--accent-primary-light)' }}>
                            <Sparkles size={14} style={{ color: 'var(--warning)' }} />
                            <span>{opp.nextBestAction || 'Confirm requirements details.'}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
