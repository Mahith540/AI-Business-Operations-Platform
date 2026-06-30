'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Mail, Phone, Sparkles, Send, Info } from 'lucide-react';

export default function UnifiedInbox({ accessToken, initialChannel }) {
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingTimeline, setLoadingTimeline] = useState(false);

  // Message composition states
  const [composeText, setComposeText] = useState('');
  const [composeType, setComposeType] = useState('WHATSAPP_OUT'); // WHATSAPP_OUT, EMAIL, CALL
  const [isSending, setIsSending] = useState(false);
  const [apiLog, setApiLog] = useState('');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    async function fetchContacts() {
      try {
        setLoadingContacts(true);
        const res = await fetch('/api/contacts', {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        const data = await res.json();
        if (data.success) {
          setContacts(data.contacts);
          if (data.contacts.length > 0) {
            setSelectedContact(data.contacts[0]);
          }
        }
      } catch (err) {
        console.error('Fetch contacts failed:', err);
      } finally {
        setLoadingContacts(false);
      }
    }
    fetchContacts();
  }, [accessToken]);

  useEffect(() => {
    if (!selectedContact) return;
    fetchTimeline();
    setApiLog('');
  }, [selectedContact, accessToken]);

  async function fetchTimeline() {
    try {
      setLoadingTimeline(true);
      const res = await fetch(`/api/contacts/${selectedContact.id}/timeline`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (data.success) {
        setTimeline(data.timelineItems);
      }
    } catch (err) {
      console.error('Fetch timeline failed:', err);
    } finally {
      setLoadingTimeline(false);
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [timeline]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!composeText.trim() || isSending || !selectedContact) return;

    setIsSending(true);
    setApiLog('');

    // Map composition type to direction
    const direction = composeType === 'WHATSAPP_OUT' ? 'outgoing' : 'outgoing';

    try {
      const res = await fetch(`/api/contacts/${selectedContact.id}/timeline`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          type: composeType,
          content: composeText,
          direction
        })
      });
      const data = await res.json();

      if (data.success) {
        setComposeText('');
        if (data.apiResult) {
          setApiLog(data.apiResult);
        }
        // Reload timeline
        await fetchTimeline();
      } else {
        alert(data.error || 'Failed to dispatch message');
      }
    } catch (err) {
      console.error('Send timeline item failed:', err);
    } finally {
      setIsSending(false);
    }
  };

  const getChannelIcon = (type) => {
    switch (type) {
      case 'WHATSAPP_IN':
      case 'WHATSAPP_OUT':
        return <MessageSquare size={16} />;
      case 'EMAIL':
        return <Mail size={16} />;
      default:
        return <Phone size={16} />;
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

  const formatDirection = (dir) => {
    return dir === 'incoming' ? 'Incoming' : 'Outgoing';
  };

  return (
    <div className="inbox-layout">
      {/* Left Column: Accounts List */}
      <div className="inbox-contact-list">
        <div style={{ padding: 'var(--space-md) var(--space-lg)', borderBottom: '1px solid var(--border-subtle)', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Active Communication Channels
        </div>
        {loadingContacts ? (
          <div className="skeleton" style={{ height: '200px', margin: 'var(--space-md)' }} />
        ) : contacts.length === 0 ? (
          <div className="empty-state" style={{ padding: 'var(--space-xl)' }}>
            <p style={{ color: 'var(--text-muted)' }}>No customer profiles found</p>
          </div>
        ) : (
          contacts.map(c => (
            <div
              key={c.id}
              className={`inbox-contact-item ${selectedContact?.id === c.id ? 'active' : ''}`}
              onClick={() => setSelectedContact(c)}
            >
              <div className="inbox-contact-avatar">{c.name.charAt(0)}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="inbox-contact-name">{c.name}</div>
                <div className="inbox-contact-preview">{c.phone}</div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Right Column: Timeline details & AI Insights */}
      <div className="inbox-timeline">
        {selectedContact ? (
          <>
            <div className="inbox-timeline-header">
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{selectedContact.name}</h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {selectedContact.email} • {selectedContact.phone}
                </span>
              </div>
              {apiLog && (
                <div className="status-badge lead flex items-center gap-sm" style={{ fontSize: '0.75rem' }}>
                  <Info size={12} /> {apiLog}
                </div>
              )}
            </div>

            <div className="inbox-timeline-messages" style={{ overflowY: 'auto' }}>
              {loadingTimeline && timeline.length === 0 ? (
                <div className="skeleton" style={{ height: '200px' }} />
              ) : (
                (() => {
                  const filtered = [...timeline].reverse().filter(item => {
                    if (initialChannel === 'WHATSAPP') return item.type.startsWith('WHATSAPP');
                    if (initialChannel === 'EMAIL') return item.type === 'EMAIL';
                    if (initialChannel === 'CALL') return item.type === 'CALL';
                    return true;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="empty-state">
                        <div className="empty-state-icon">📬</div>
                        <h3 className="empty-state-title">Inbox Timeline Empty</h3>
                        <p className="empty-state-text">No message logs or records match the selected channel filter.</p>
                      </div>
                    );
                  }

                  return filtered.map(item => (
                    <div key={item.id} className="timeline-item">
                      <div className={getTimelineIconClass(item.type)}>{getChannelIcon(item.type)}</div>
                      <div className="timeline-content">
                        <div className="timeline-meta">
                          <span className={`timeline-direction ${item.direction}`}>
                            {formatDirection(item.direction)}
                          </span>
                          <span>{new Date(item.timestamp).toLocaleString()}</span>
                        </div>
                        <div className="timeline-text">{item.content}</div>

                        {/* AI Timeline analytics */}
                        {(item.aiSummary || item.sentiment || item.intent || item.nextAction) && (
                          <div className="timeline-ai-insights">
                            {item.aiSummary && (
                              <div className="ai-insight-item" style={{ gridColumn: 'span 2' }}>
                                <div className="ai-insight-label">AI Executive Summary</div>
                                <div className="ai-insight-value" style={{ fontWeight: 400, color: 'var(--text-primary)', fontSize: '0.75rem' }}>
                                  {item.aiSummary}
                                </div>
                              </div>
                            )}
                            {item.sentiment && (
                              <div className="ai-insight-item">
                                <div className="ai-insight-label">Sentiment</div>
                                <div className="ai-insight-value">{item.sentiment}</div>
                              </div>
                            )}
                            {item.intent && (
                              <div className="ai-insight-item">
                                <div className="ai-insight-label">Intent</div>
                                <div className="ai-insight-value">{item.intent}</div>
                              </div>
                            )}
                            {item.nextAction && (
                              <div className="ai-insight-item" style={{ gridColumn: 'span 2', borderTop: '1px dashed var(--border-subtle)', paddingTop: '6px', marginTop: '4px' }}>
                                <div className="ai-insight-label flex items-center gap-sm" style={{ color: 'var(--warning)' }}>
                                  <Sparkles size={10} /> Recommended Action
                                </div>
                                <div className="ai-insight-value" style={{ color: 'var(--warning)', fontWeight: 600 }}>
                                  {item.nextAction}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ));
                })()
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Compose/Reply Form */}
            <div className="chat-input-area" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <form onSubmit={handleSendMessage} className="flex flex-col gap-sm">
                <div className="flex justify-between items-center">
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Compose Communications</span>
                  <select
                    className="form-select"
                    value={composeType}
                    onChange={(e) => setComposeType(e.target.value)}
                    style={{ width: '160px', padding: '4px 24px 4px 10px', height: '28px', fontSize: '0.75rem', backgroundImage: 'none' }}
                  >
                    <option value="WHATSAPP_OUT">💬 Send WhatsApp</option>
                    <option value="EMAIL">✉️ Log Email Out</option>
                    <option value="CALL">📞 Log Phone Call</option>
                  </select>
                </div>
                <div className="chat-input-wrapper" style={{ padding: '4px 4px 4px 12px' }}>
                  <input
                    type="text"
                    className="chat-input"
                    placeholder={composeType === 'WHATSAPP_OUT' ? 'Type WhatsApp message to send...' : composeType === 'EMAIL' ? 'Log outgoing email body...' : 'Document phone conversation details...'}
                    value={composeText}
                    onChange={(e) => setComposeText(e.target.value)}
                    disabled={isSending}
                    required
                  />
                  <button type="submit" className="chat-send-btn" disabled={isSending || !composeText.trim()} style={{ width: '32px', height: '32px' }}>
                    <Send size={12} />
                  </button>
                </div>
              </form>
            </div>
          </>
        ) : (
          <div className="empty-state" style={{ height: '100%' }}>
            <div className="empty-state-icon">📨</div>
            <h3 className="empty-state-title">Select a Conversation</h3>
            <p className="empty-state-text">Select an active customer profile from the left channel selector to review their communications timeline.</p>
          </div>
        )}
      </div>
    </div>
  );
}
