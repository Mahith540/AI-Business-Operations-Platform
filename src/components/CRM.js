'use client';

import React, { useState, useEffect } from 'react';
import { Users, Target, Search, Plus, Sparkles, ArrowRight, ArrowLeft, CheckCircle, TrendingUp, XCircle } from 'lucide-react';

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
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Inline opportunity form
  const [showOppForm, setShowOppForm] = useState(false);
  const [newOpp, setNewOpp] = useState({ title: '', value: '', status: 'LEAD', contactId: '', nextBestAction: '' });
  const [oppFormError, setOppFormError] = useState('');
  const [isOppSubmitting, setIsOppSubmitting] = useState(false);

  useEffect(() => {
    fetchCRMData();
  }, [accessToken]);

  async function fetchCRMData() {
    try {
      setLoading(true);
      const [contactsRes, oppsRes] = await Promise.all([
        fetch('/api/contacts', {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }),
        fetch('/api/opportunities', {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        })
      ]);

      const contactsData = await contactsRes.json();
      const oppsData = await oppsRes.json();

      if (contactsData.success) {
        setContacts(contactsData.contacts);
        if (contactsData.contacts.length > 0) {
          setNewOpp(prev => ({ ...prev, contactId: contactsData.contacts[0].id }));
        }
      }
      if (oppsData.success) {
        setOpportunities(oppsData.opportunities);
      }
    } catch (err) {
      console.error('Fetch CRM failed:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleAddContact = async (e) => {
    e.preventDefault();
    if (!newContact.name || !newContact.email || !newContact.phone) return;

    try {
      setIsSubmitting(true);
      setFormError('');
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
        setContacts(prev => [data.contact, ...prev]);
        setNewContact({ name: '', email: '', phone: '' });
        setShowAddForm(false);
        // Refresh contact binding dropdown
        setNewOpp(prev => ({ ...prev, contactId: data.contact.id }));
      } else {
        setFormError(data.error || 'Failed to create contact');
      }
    } catch {
      setFormError('Failed to link contact.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddOpportunity = async (e) => {
    e.preventDefault();
    if (!newOpp.title || !newOpp.value || !newOpp.contactId) return;

    try {
      setIsOppSubmitting(true);
      setOppFormError('');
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
        // Link contact name locally
        const matchedContact = contacts.find(c => c.id === newOpp.contactId);
        const createdOpp = {
          ...data.opportunity,
          contact: matchedContact ? { name: matchedContact.name } : null
        };
        setOpportunities(prev => [createdOpp, ...prev]);
        setNewOpp({ title: '', value: '', status: 'LEAD', contactId: contacts[0]?.id || '', nextBestAction: '' });
        setShowOppForm(false);
      } else {
        setOppFormError(data.error || 'Failed to create opportunity');
      }
    } catch {
      setOppFormError('Failed to create deal.');
    } finally {
      setIsOppSubmitting(false);
    }
  };

  const handleUpdateOppStatus = async (oppId, newStatus) => {
    // Optimistic update
    setOpportunities(prev => prev.map(opp => opp.id === oppId ? { ...opp, status: newStatus } : opp));

    try {
      const res = await fetch('/api/opportunities', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id: oppId, status: newStatus })
      });
      const data = await res.json();
      if (!data.success) {
        fetchCRMData(); // revert on failure
      }
    } catch {
      fetchCRMData();
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  };

  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  const STAGES = ['LEAD', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'];

  // Sum opportunities by stage
  const getStageTotal = (stage) => {
    return opportunities
      .filter(o => o.status === stage)
      .reduce((sum, o) => sum + o.value, 0);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeIn 0.4s var(--ease-out) both', fontFamily: 'Outfit, Inter, sans-serif' }}>
      
      {/* Navigation tabs */}
      <div className="tabs">
        <button className={`tab ${activeTab === 'contacts' ? 'active' : ''}`} onClick={() => setActiveTab('contacts')}>
          <Users size={16} /> Customers Directory
        </button>
        <button className={`tab ${activeTab === 'opportunities' ? 'active' : ''}`} onClick={() => setActiveTab('opportunities')}>
          <Target size={16} /> Deal Pipeline Kanban
        </button>
      </div>

      {activeTab === 'contacts' && (
        <div className="flex flex-col gap-md">
          {/* Controls Bar */}
          <div className="flex justify-between items-center gap-md flex-wrap">
            <div className="search-wrapper" style={{ maxWidth: '320px', width: '100%' }}>
              <Search className="search-icon" size={16} />
              <input
                type="text"
                className="search-input"
                placeholder="Search customers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
              <Plus size={16} /> Register Contact
            </button>
          </div>

          {/* Add Contact Form */}
          {showAddForm && (
            <form className="card" onSubmit={handleAddContact} style={{ padding: 'var(--space-lg)', animation: 'fadeSlideUp 0.3s ease-out' }}>
              <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 'var(--space-md)' }}>Register Client Contact Profile</h4>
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
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="E.g., john@acme.com"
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
                    placeholder="E.g., 9876543210"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    required
                  />
                </div>
              </div>
              {formError && <p style={{ color: 'var(--danger)', fontSize: '0.8125rem', marginBottom: 'var(--space-md)' }}>{formError}</p>}
              <div className="flex gap-sm">
                <button type="submit" className="btn btn-primary btn-sm" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Register Profile'}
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
                  <label className="form-label">Monetary Value (INR)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="E.g., 500000"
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
                    <option value="">Choose Contact...</option>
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

          {/* Kanban Board columns */}
          {loading ? (
            <div className="skeleton" style={{ height: '400px', borderRadius: '12px' }} />
          ) : (
            <div 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '12px',
                minHeight: '450px',
                overflowX: 'auto'
              }}
            >
              {STAGES.map(stage => {
                const stageOpps = opportunities.filter(o => o.status === stage);
                return (
                  <div 
                    key={stage}
                    style={{
                      background: 'rgba(255, 255, 255, 0.005)',
                      border: '1px solid rgba(255, 255, 255, 0.04)',
                      borderRadius: '12px',
                      padding: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      minWidth: '200px'
                    }}
                  >
                    {/* Stage Header */}
                    <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.06)', paddingBottom: '8px' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#ffffff', letterSpacing: '0.02em' }}>{stage}</div>
                      <div style={{ fontSize: '0.7rem', color: '#8e8e93', marginTop: '2px', fontWeight: 500 }}>
                        {stageOpps.length} deals • {formatCurrency(getStageTotal(stage))}
                      </div>
                    </div>

                    {/* Stage Card list */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, overflowY: 'auto' }}>
                      {stageOpps.map(opp => {
                        const currentStageIdx = STAGES.indexOf(opp.status);
                        return (
                          <div 
                            key={opp.id}
                            style={{
                              padding: '12px',
                              borderRadius: '8px',
                              background: 'rgba(255, 255, 255, 0.01)',
                              border: '1px solid rgba(255, 255, 255, 0.06)',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '8px',
                              transition: 'transform 0.2s ease',
                              position: 'relative'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}
                          >
                            <div>
                              <div style={{ fontSize: '0.8rem', fontWeight: 650, color: '#ffffff' }}>{opp.title}</div>
                              <div style={{ fontSize: '0.7rem', color: '#8e8e93', marginTop: '2px' }}>Client: {opp.contact?.name || 'Unknown'}</div>
                            </div>

                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ffffff' }}>
                              {formatCurrency(opp.value)}
                            </div>

                            {/* NBA Suggestions tag */}
                            {opp.nextBestAction && (
                              <div 
                                style={{
                                  fontSize: '0.6875rem',
                                  color: 'var(--warning)',
                                  background: 'rgba(245, 158, 11, 0.04)',
                                  border: '1px dashed rgba(245, 158, 11, 0.2)',
                                  borderRadius: '6px',
                                  padding: '6px 8px',
                                  display: 'flex',
                                  alignItems: 'start',
                                  gap: '4px',
                                  lineHeight: '1.3'
                                }}
                              >
                                <Sparkles size={10} style={{ flexShrink: 0, marginTop: '2px' }} />
                                <span>{opp.nextBestAction}</span>
                              </div>
                            )}

                            {/* Stage advance / demote triggers */}
                            <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '6px', marginTop: '4px' }}>
                              {currentStageIdx > 0 ? (
                                <button 
                                  title="Previous Stage"
                                  onClick={() => handleUpdateOppStatus(opp.id, STAGES[currentStageIdx - 1])}
                                  style={{ background: 'transparent', border: 'none', color: '#636366', cursor: 'pointer', padding: '2px' }}
                                  onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
                                  onMouseLeave={(e) => e.currentTarget.style.color = '#636366'}
                                >
                                  <ArrowLeft size={12} />
                                </button>
                              ) : <div />}

                              <div style={{ display: 'flex', gap: '4px' }}>
                                <button 
                                  title="Mark Won"
                                  onClick={() => handleUpdateOppStatus(opp.id, 'WON')}
                                  style={{ background: 'transparent', border: 'none', color: '#636366', cursor: 'pointer', padding: '2px' }}
                                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--success)'}
                                  onMouseLeave={(e) => e.currentTarget.style.color = '#636366'}
                                >
                                  <CheckCircle size={12} />
                                </button>
                                <button 
                                  title="Mark Lost"
                                  onClick={() => handleUpdateOppStatus(opp.id, 'LOST')}
                                  style={{ background: 'transparent', border: 'none', color: '#636366', cursor: 'pointer', padding: '2px' }}
                                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--danger)'}
                                  onMouseLeave={(e) => e.currentTarget.style.color = '#636366'}
                                >
                                  <XCircle size={12} />
                                </button>
                              </div>

                              {currentStageIdx < STAGES.length - 1 ? (
                                <button 
                                  title="Next Stage"
                                  onClick={() => handleUpdateOppStatus(opp.id, STAGES[currentStageIdx + 1])}
                                  style={{ background: 'transparent', border: 'none', color: '#636366', cursor: 'pointer', padding: '2px' }}
                                  onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
                                  onMouseLeave={(e) => e.currentTarget.style.color = '#636366'}
                                >
                                  <ArrowRight size={12} />
                                </button>
                              ) : <div />}
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
