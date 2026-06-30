'use client';

import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, User, Plus, X, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';

interface Contact {
  id: string;
  name: string;
}

interface Meeting {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  contactId?: string;
  contact?: {
    name: string;
  };
}

interface CalendarProps {
  accessToken: string;
}

export default function Calendar({ accessToken }: CalendarProps) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Month navigation states
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [contactId, setContactId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCalendarData();
  }, [accessToken]);

  async function fetchCalendarData() {
    try {
      setLoading(true);
      setError(null);

      const [meetingsRes, contactsRes] = await Promise.all([
        fetch('/api/meetings', {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }),
        fetch('/api/contacts', {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        })
      ]);

      const meetingsData = await meetingsRes.json();
      const contactsData = await contactsRes.json();

      if (meetingsData.success) {
        setMeetings(meetingsData.meetings);
      } else {
        setError(meetingsData.error || 'Failed to load meetings');
      }

      if (contactsData.success) {
        setContacts(contactsData.contacts);
      }
    } catch {
      setError('Connection issue fetching calendar events.');
    } finally {
      setLoading(false);
    }
  }

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startTime || !endTime || submitting) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/meetings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title,
          description: description.trim() || undefined,
          startTime,
          endTime,
          contactId: contactId || undefined
        })
      });

      const data = await res.json();
      if (data.success) {
        const linkedContact = contacts.find(c => c.id === contactId);
        const newMeeting: Meeting = {
          ...data.meeting,
          contact: linkedContact ? { name: linkedContact.name } : undefined
        };

        setMeetings(prev => [...prev, newMeeting].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()));
        setTitle('');
        setDescription('');
        setStartTime('');
        setEndTime('');
        setContactId('');
        setShowAddModal(false);
      } else {
        alert(data.error || 'Failed to schedule meeting');
      }
    } catch {
      alert('Error scheduling meeting.');
    } finally {
      setSubmitting(false);
    }
  };

  // Helper Calendar Math functions
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    return { firstDayIndex, totalDays };
  };

  const { firstDayIndex, totalDays } = getDaysInMonth(currentDate);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Filter meetings for the selected date
  const getSelectedDayMeetings = () => {
    return meetings.filter(m => {
      const mDate = new Date(m.startTime);
      return (
        mDate.getDate() === selectedDate.getDate() &&
        mDate.getMonth() === selectedDate.getMonth() &&
        mDate.getFullYear() === selectedDate.getFullYear()
      );
    });
  };

  // Check if a day has meetings
  const dayHasMeetings = (day: number) => {
    return meetings.some(m => {
      const mDate = new Date(m.startTime);
      return (
        mDate.getDate() === day &&
        mDate.getMonth() === currentDate.getMonth() &&
        mDate.getFullYear() === currentDate.getFullYear()
      );
    });
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (loading) {
    return (
      <div className="card skeleton" style={{ height: '350px', background: 'rgba(255,255,255,0.01)', borderRadius: '12px' }} />
    );
  }

  if (error) {
    return (
      <div className="card" style={{ borderLeft: '4px solid var(--danger)', background: 'rgba(239,68,68,0.02)', margin: 'var(--space-md) 0' }}>
        <p style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>{error}</p>
      </div>
    );
  }

  const selectedMeetings = getSelectedDayMeetings();

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', animation: 'fadeIn 0.4s var(--ease-out) both' }}>
      
      {/* Calendar Grid Section */}
      <div className="card" style={{ padding: '24px', border: '1px solid rgba(255, 255, 255, 0.06)', background: 'rgba(255, 255, 255, 0.01)' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CalendarIcon size={18} style={{ color: 'var(--accent-primary-light)' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 650, color: '#ffffff' }}>
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h3>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button className="btn btn-sm btn-ghost" style={{ padding: '4px 8px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }} onClick={prevMonth}>
              <ChevronLeft size={16} />
            </button>
            <button className="btn btn-sm btn-ghost" style={{ padding: '4px 8px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }} onClick={nextMonth}>
              <ChevronRight size={16} />
            </button>
            <button className="btn btn-sm btn-primary" style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }} onClick={() => setShowAddModal(true)}>
              <Plus size={14} /> Schedule Call
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', textAlign: 'center', marginBottom: '8px' }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <span key={d} style={{ fontSize: '0.7rem', color: '#8e8e93', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{d}</span>
          ))}
        </div>

        {/* Calendar Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
          {/* Empty prefix slots */}
          {[...Array(firstDayIndex)].map((_, idx) => (
            <div key={`empty-${idx}`} style={{ height: '64px', opacity: 0.15, background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.02)', borderRadius: '8px' }} />
          ))}

          {/* Month days */}
          {[...Array(totalDays)].map((_, idx) => {
            const day = idx + 1;
            const isToday = day === new Date().getDate() && currentDate.getMonth() === new Date().getMonth() && currentDate.getFullYear() === new Date().getFullYear();
            const isSelected = day === selectedDate.getDate() && currentDate.getMonth() === selectedDate.getMonth() && currentDate.getFullYear() === selectedDate.getFullYear();
            const hasEvents = dayHasMeetings(day);

            return (
              <div
                key={`day-${day}`}
                onClick={() => setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
                style={{
                  height: '64px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '6px 8px',
                  borderRadius: '8px',
                  background: isSelected 
                    ? 'rgba(255, 255, 255, 0.08)' 
                    : isToday 
                    ? 'rgba(255, 255, 255, 0.02)' 
                    : hasEvents 
                    ? 'rgba(168, 85, 247, 0.03)' 
                    : 'transparent',
                  border: isSelected 
                    ? '1px solid #ffffff' 
                    : isToday 
                    ? '1px solid rgba(255, 255, 255, 0.15)' 
                    : hasEvents 
                    ? '1px solid rgba(168, 85, 247, 0.35)' 
                    : '1px solid rgba(255, 255, 255, 0.04)',
                  cursor: 'pointer',
                  userSelect: 'none',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.borderColor = hasEvents ? 'rgba(168, 85, 247, 0.6)' : 'rgba(255, 255, 255, 0.15)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.borderColor = isToday 
                      ? 'rgba(255, 255, 255, 0.15)' 
                      : hasEvents 
                      ? 'rgba(168, 85, 247, 0.35)' 
                      : 'rgba(255, 255, 255, 0.04)';
                  }
                }}
              >
                <span style={{ fontSize: '0.8125rem', fontWeight: isSelected || isToday ? 600 : 400, color: isSelected || isToday ? '#ffffff' : '#a1a1a6' }}>
                  {day}
                </span>

                {/* Event Dot Marker */}
                {hasEvents && (
                  <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#ffffff', alignSelf: 'center', marginBottom: '2px', boxShadow: '0 0 6px #ffffff' }} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Selected day agenda */}
      <div className="card" style={{ padding: '24px', border: '1px solid rgba(255, 255, 255, 0.06)', background: 'rgba(255, 255, 255, 0.01)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 650, color: '#ffffff' }}>Agenda for Selected Day</h4>
          <p style={{ fontSize: '0.72rem', color: '#8e8e93', marginTop: '2px' }}>
            {selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, overflowY: 'auto' }}>
          {selectedMeetings.length === 0 ? (
            <div style={{ padding: '24px 12px', textAlign: 'center', opacity: 0.5, border: '1px dashed rgba(255,255,255,0.06)', borderRadius: '8px' }}>
              <Clock size={16} style={{ color: '#8e8e93', marginBottom: '6px' }} />
              <div style={{ fontSize: '0.75rem', color: '#a1a1a6' }}>No events scheduled</div>
            </div>
          ) : (
            selectedMeetings.map(m => (
              <div 
                key={m.id} 
                style={{
                  padding: '12px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}
              >
                <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#ffffff' }}>{m.title}</div>
                {m.description && <div style={{ fontSize: '0.72rem', color: '#8e8e93' }}>{m.description}</div>}
                <div style={{ display: 'flex', gap: '10px', marginTop: '4px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.6875rem', color: '#8e8e93', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={10} />
                    {new Date(m.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(m.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {m.contact && (
                    <span style={{ fontSize: '0.6875rem', color: '#8e8e93', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <User size={10} />
                      {m.contact.name}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Schedule Call / Event Creator Modal */}
      {showAddModal && (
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
          <form 
            onSubmit={handleCreateMeeting}
            className="card"
            style={{
              width: '90%',
              maxWidth: '460px',
              padding: '24px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              background: 'rgba(10, 10, 10, 0.95)',
              borderRadius: '16px',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >
            <button 
              type="button"
              onClick={() => setShowAddModal(false)}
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

            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 650, color: '#ffffff' }}>Schedule Call or Event</h3>
              <p style={{ fontSize: '0.72rem', color: '#8e8e93', marginTop: '2px' }}>Configure timing and customer references</p>
            </div>

            <div className="form-group">
              <label className="form-label">Event Title</label>
              <input 
                type="text" 
                className="form-input" 
                value={title} 
                onChange={e => setTitle(e.target.value)} 
                placeholder="Product specs call / Demo session..." 
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description (Optional)</label>
              <textarea 
                className="form-input" 
                value={description} 
                onChange={e => setDescription(e.target.value)} 
                placeholder="Details of call agenda..." 
                rows={2}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Start Time</label>
                <input 
                  type="datetime-local" 
                  className="form-input" 
                  value={startTime} 
                  onChange={e => setStartTime(e.target.value)} 
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">End Time</label>
                <input 
                  type="datetime-local" 
                  className="form-input" 
                  value={endTime} 
                  onChange={e => setEndTime(e.target.value)} 
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Link CRM Contact (Optional)</label>
              <select 
                className="form-select" 
                value={contactId} 
                onChange={e => setContactId(e.target.value)}
              >
                <option value="">No Profile Linked</option>
                {contacts.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-sm" style={{ marginTop: '8px' }}>
              <button 
                type="button" 
                className="btn btn-sm btn-ghost" 
                style={{ borderRadius: '8px', fontSize: '0.75rem' }}
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-sm btn-primary" 
                style={{ borderRadius: '8px', fontSize: '0.75rem' }}
                disabled={submitting}
              >
                {submitting ? 'Scheduling...' : 'Save Schedule'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
