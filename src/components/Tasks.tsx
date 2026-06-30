'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ArrowUpDown, Calendar, User, Trash2, Clock, CheckCircle2, Circle, AlertCircle, RefreshCw } from 'lucide-react';

interface Contact {
  id: string;
  name: string;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  dueDate?: string;
  contactId?: string;
  contact?: {
    name: string;
  };
}

interface TasksProps {
  accessToken: string;
}

export default function Tasks({ accessToken }: TasksProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter & Sort States
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority'>('dueDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Form States
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [contactId, setContactId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTasksAndContacts();
  }, [accessToken]);

  async function fetchTasksAndContacts() {
    try {
      setLoading(true);
      setError(null);

      const [tasksRes, contactsRes] = await Promise.all([
        fetch('/api/tasks', {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }),
        fetch('/api/contacts', {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        })
      ]);

      const tasksData = await tasksRes.json();
      const contactsData = await contactsRes.json();

      if (tasksData.success) {
        setTasks(tasksData.tasks);
      } else {
        setError(tasksData.error || 'Failed to load tasks');
      }

      if (contactsData.success) {
        setContacts(contactsData.contacts);
      }
    } catch (err) {
      setError('Connection failure loading tasks board.');
    } finally {
      setLoading(false);
    }
  }

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title,
          description: description.trim() || undefined,
          dueDate: dueDate || undefined,
          priority,
          contactId: contactId || undefined
        })
      });

      const data = await res.json();
      if (data.success) {
        // Link contact name locally if selected
        const linkedContact = contacts.find(c => c.id === contactId);
        const newTask: Task = {
          ...data.task,
          contact: linkedContact ? { name: linkedContact.name } : undefined
        };

        setTasks(prev => [newTask, ...prev]);
        setTitle('');
        setDescription('');
        setDueDate('');
        setPriority('MEDIUM');
        setContactId('');
        setShowAddForm(false);
      } else {
        alert(data.error || 'Failed to create task');
      }
    } catch {
      alert('Error creating task.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (taskId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'PENDING' ? 'COMPLETED' : 'PENDING';
    
    // Optimistic update
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: nextStatus } : t));

    try {
      const res = await fetch('/api/tasks', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id: taskId, status: nextStatus })
      });
      const data = await res.json();
      if (!data.success) {
        // Revert on failure
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: currentStatus } : t));
      }
    } catch {
      // Revert on error
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: currentStatus } : t));
    }
  };

  // Sort & Filter logic
  const priorityWeight = (p: string) => {
    switch (p.toUpperCase()) {
      case 'HIGH': return 3;
      case 'MEDIUM': return 2;
      case 'LOW': return 1;
      default: return 0;
    }
  };

  const getFilteredAndSortedTasks = () => {
    return tasks
      .filter(task => {
        const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter;
        const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;
        return matchesStatus && matchesPriority;
      })
      .sort((a, b) => {
        let comparison = 0;

        if (sortBy === 'dueDate') {
          const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
          const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
          comparison = dateA - dateB;
        } else if (sortBy === 'priority') {
          comparison = priorityWeight(b.priority) - priorityWeight(a.priority);
        }

        return sortOrder === 'asc' ? comparison : -comparison;
      });
  };

  const filteredTasks = getFilteredAndSortedTasks();

  const getPriorityBadgeClass = (p: string) => {
    switch (p.toUpperCase()) {
      case 'HIGH': return 'priority-high';
      case 'MEDIUM': return 'priority-medium';
      case 'LOW': return 'priority-low';
      default: return '';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeIn 0.4s var(--ease-out) both' }}>
      
      {/* Top Filter & Sort Bar */}
      <div 
        style={{
          display: 'flex',
          justifyContent: 'between',
          alignItems: 'center',
          gap: '16px',
          flexWrap: 'wrap',
          background: 'rgba(255, 255, 255, 0.01)',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          borderRadius: '12px',
          padding: '16px 20px',
          backdropFilter: 'blur(10px)'
        }}
      >
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Status Tabs */}
          <div style={{ display: 'flex', gap: '4px', background: 'rgba(255, 255, 255, 0.04)', padding: '3px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.04)' }}>
            {(['ALL', 'PENDING', 'COMPLETED'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: 'none',
                  background: statusFilter === tab ? '#ffffff' : 'transparent',
                  color: statusFilter === tab ? '#000000' : '#8e8e93',
                  fontSize: '0.75rem',
                  fontWeight: statusFilter === tab ? 600 : 400,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {tab.charAt(0) + tab.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          {/* Priority Filter Select */}
          <select
            className="form-select"
            value={priorityFilter}
            onChange={(e: any) => setPriorityFilter(e.target.value)}
            style={{ width: '130px', height: '30px', fontSize: '0.75rem', padding: '4px 10px' }}
          >
            <option value="ALL">All Priorities</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>
        </div>

        {/* Sort controls */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginLeft: 'auto' }}>
          <button
            className="btn btn-sm btn-ghost"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }}
            onClick={() => {
              if (sortBy === 'dueDate') {
                setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
              } else {
                setSortBy('dueDate');
                setSortOrder('asc');
              }
            }}
          >
            <ArrowUpDown size={12} />
            <span>Due Date {sortBy === 'dueDate' && (sortOrder === 'asc' ? '↑' : '↓')}</span>
          </button>

          <button
            className="btn btn-sm btn-ghost"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }}
            onClick={() => {
              if (sortBy === 'priority') {
                setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
              } else {
                setSortBy('priority');
                setSortOrder('desc');
              }
            }}
          >
            <ArrowUpDown size={12} />
            <span>Priority {sortBy === 'priority' && (sortOrder === 'asc' ? '↑' : '↓')}</span>
          </button>

          <button 
            className="btn btn-sm btn-primary" 
            style={{ borderRadius: '8px', fontSize: '0.75rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}
            onClick={() => setShowAddForm(prev => !prev)}
          >
            <Plus size={14} /> Add Task
          </button>
        </div>
      </div>

      {/* Add Task Form overlay block */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleCreateTask}
            className="card"
            style={{
              padding: '20px',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              background: 'rgba(255, 255, 255, 0.01)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              overflow: 'hidden'
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                  placeholder="Review pricing with John..." 
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Priority</label>
                <select 
                  className="form-select" 
                  value={priority} 
                  onChange={e => setPriority(e.target.value)}
                >
                  <option value="HIGH">⚠️ High</option>
                  <option value="MEDIUM">⚡ Medium</option>
                  <option value="LOW">💤 Low</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description (Optional)</label>
              <textarea 
                className="form-input" 
                value={description} 
                onChange={e => setDescription(e.target.value)} 
                placeholder="Include bulk pricing options for the 10 rack hardware proposal."
                rows={2}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Due Date (Optional)</label>
                <input 
                  type="datetime-local" 
                  className="form-input" 
                  value={dueDate} 
                  onChange={e => setDueDate(e.target.value)} 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Link Customer Contact</label>
                <select 
                  className="form-select" 
                  value={contactId} 
                  onChange={e => setContactId(e.target.value)}
                >
                  <option value="">No Contact Linked</option>
                  {contacts.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-sm" style={{ marginTop: '8px' }}>
              <button 
                type="button" 
                className="btn btn-sm btn-ghost" 
                style={{ borderRadius: '8px', fontSize: '0.75rem' }}
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-sm btn-primary" 
                style={{ borderRadius: '8px', fontSize: '0.75rem' }}
                disabled={submitting}
              >
                {submitting ? 'Creating...' : 'Save Task'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Tasks List */}
      <div className="flex flex-col gap-sm">
        {filteredTasks.length === 0 ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center', border: '1px solid rgba(255, 255, 255, 0.04)' }}>
            <AlertCircle size={24} style={{ color: '#8e8e93', marginBottom: '8px' }} />
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#ffffff' }}>No tasks found</h3>
            <p style={{ fontSize: '0.75rem', color: '#8e8e93', marginTop: '4px' }}>There are no tasks that match your active filters.</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {filteredTasks.map(task => {
              const isCompleted = task.status === 'COMPLETED';
              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="card"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '16px 20px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    background: isCompleted ? 'rgba(255, 255, 255, 0.005)' : 'rgba(255, 255, 255, 0.01)',
                    opacity: isCompleted ? 0.6 : 1,
                    transition: 'all 0.2s ease'
                  }}
                >
                  {/* Status Checkbox */}
                  <button
                    onClick={() => handleToggleStatus(task.id, task.status)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: isCompleted ? '#ffffff' : '#8e8e93',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 0
                    }}
                  >
                    {isCompleted ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                  </button>

                  {/* Task details */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h4 
                      style={{ 
                        fontSize: '0.875rem', 
                        fontWeight: 600, 
                        color: isCompleted ? '#8e8e93' : '#ffffff',
                        textDecoration: isCompleted ? 'line-through' : 'none',
                        transition: 'all 0.2s ease',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {task.title}
                    </h4>
                    {task.description && (
                      <p style={{ fontSize: '0.75rem', color: '#8e8e93', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {task.description}
                      </p>
                    )}

                    {/* Metadata tags */}
                    <div style={{ display: 'flex', gap: '12px', marginTop: '6px', flexWrap: 'wrap' }}>
                      {task.dueDate && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.6875rem', color: '#8e8e93' }}>
                          <Clock size={10} />
                          {new Date(task.dueDate).toLocaleDateString()} at {new Date(task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}

                      {task.contact && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.6875rem', color: '#8e8e93' }}>
                          <User size={10} />
                          {task.contact.name}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Priority Indicator */}
                  <div 
                    style={{
                      fontSize: '0.6875rem',
                      fontWeight: 600,
                      padding: '4px 8px',
                      borderRadius: '4px',
                      background: task.priority === 'HIGH' ? 'rgba(239, 68, 68, 0.1)' : task.priority === 'MEDIUM' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                      color: task.priority === 'HIGH' ? '#ef4444' : task.priority === 'MEDIUM' ? '#f59e0b' : '#a1a1a6',
                      border: `1px solid ${task.priority === 'HIGH' ? 'rgba(239, 68, 68, 0.15)' : task.priority === 'MEDIUM' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.08)'}`
                    }}
                  >
                    {task.priority}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
