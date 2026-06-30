'use client';

import React, { useState, useEffect } from 'react';
import { Play, Sparkles, CheckCircle2, RotateCcw, AlertTriangle } from 'lucide-react';

export default function WorkflowSimulator({ accessToken }) {
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Simulation states
  const [isRunning, setIsRunning] = useState(false);
  const [activeStepNum, setActiveStepNum] = useState(0); // 1 to 6
  const [stepStatuses, setStepStatuses] = useState({
    1: 'pending', // pending, active, completed, skipped
    2: 'pending',
    3: 'pending',
    4: 'pending',
    5: 'pending',
    6: 'pending'
  });
  const [logs, setLogs] = useState([]);
  const [score, setScore] = useState(null);
  const [qualified, setQualified] = useState(null);
  const [autoReply, setAutoReply] = useState('');

  const stepDetails = [
    { num: 1, label: 'Lead Intake', icon: '📥' },
    { num: 2, label: 'AI Qualification', icon: '🤖' },
    { num: 3, label: 'Score Check', icon: '📊' },
    { num: 4, label: 'Send WhatsApp', icon: '💬' },
    { num: 5, label: 'Create Task', icon: '📋' },
    { num: 6, label: 'Record Audit Log', icon: '🔒' }
  ];

  useEffect(() => {
    async function fetchContacts() {
      try {
        const res = await fetch('/api/contacts', {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        const data = await res.json();
        if (data.success) {
          setContacts(data.contacts);
          if (data.contacts.length > 0) {
            setSelectedContact(data.contacts[0].id);
          }
        }
      } catch (err) {
        console.error('Fetch contacts failed:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchContacts();
  }, [accessToken]);

  const runSimulation = async (e) => {
    e.preventDefault();
    if (!selectedContact || !message || isRunning) return;

    setIsRunning(true);
    setActiveStepNum(1);
    setStepStatuses({
      1: 'active',
      2: 'pending',
      3: 'pending',
      4: 'pending',
      5: 'pending',
      6: 'pending'
    });
    setLogs([{ name: 'Initializing workflow engine...', status: 'processing', details: 'Connecting to operations scheduler...', timestamp: new Date().toLocaleTimeString() }]);
    setScore(null);
    setQualified(null);
    setAutoReply('');

    try {
      const res = await fetch('/api/workflows/simulate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ contactId: selectedContact, message })
      });
      const result = await res.json();

      if (!result.success) {
        throw new Error(result.error || 'Automation failed');
      }

      const stepsToRun = result.steps;
      setScore(result.score);
      setQualified(result.isQualified);
      setAutoReply(result.autoReply);

      // Animate steps visually
      for (let i = 0; i < stepsToRun.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 800)); // Delay for visual pacing
        const currentStepData = stepsToRun[i];
        const stepNum = i + 1;

        // Determine step state
        let statusState = 'completed';
        if (currentStepData.status === 'pending') {
          statusState = 'skipped';
        }

        setStepStatuses(prev => ({
          ...prev,
          [stepNum]: statusState,
          [stepNum + 1]: stepNum < 6 ? 'active' : prev[stepNum + 1]
        }));

        setActiveStepNum(stepNum + 1);

        setLogs(prev => [
          ...prev.map(l => l.status === 'processing' ? { ...l, status: 'success' } : l),
          {
            name: currentStepData.name,
            status: currentStepData.status === 'completed' ? 'success' : (currentStepData.status === 'pending' ? 'error' : 'processing'),
            details: currentStepData.details,
            timestamp: new Date(currentStepData.timestamp).toLocaleTimeString()
          }
        ]);
      }
      
      setActiveStepNum(7); // Done
    } catch (err) {
      setLogs(prev => [
        ...prev.map(l => l.status === 'processing' ? { ...l, status: 'error' } : l),
        { name: 'Workflow Aborted', status: 'error', details: err.message, timestamp: new Date().toLocaleTimeString() }
      ]);
    } finally {
      setIsRunning(false);
    }
  };

  const getStepNodeClass = (stepNum) => {
    const status = stepStatuses[stepNum];
    if (status === 'completed') return 'workflow-step-node completed';
    if (status === 'active') return 'workflow-step-node active';
    if (status === 'skipped') return 'workflow-step-node pending'; // keep grayed out for skipped/bypassed
    return 'workflow-step-node pending';
  };

  const getStepLabelStyle = (stepNum) => {
    const status = stepStatuses[stepNum];
    if (status === 'skipped') return { color: 'var(--text-muted)', textDecoration: 'line-through' };
    return {};
  };

  const getConnectorClass = (stepNum) => {
    const currentStatus = stepStatuses[stepNum];
    const nextStatus = stepStatuses[stepNum + 1];

    if (currentStatus === 'completed' && nextStatus === 'completed') return 'workflow-connector completed';
    if (currentStatus === 'completed' && nextStatus === 'skipped') return 'workflow-connector';
    if (currentStatus === 'completed' && nextStatus === 'active') return 'workflow-connector active';
    return 'workflow-connector';
  };

  return (
    <div className="workflow-container flex flex-col gap-lg">
      {/* Step Visualization Nodes */}
      <div className="card">
        <div className="workflow-pipeline">
          {stepDetails.map((s, idx) => (
            <React.Fragment key={s.num}>
              <div className={`workflow-step ${stepStatuses[s.num] === 'completed' ? 'completed' : ''} ${stepStatuses[s.num] === 'active' ? 'active' : ''}`}>
                <div className={getStepNodeClass(s.num)} style={stepStatuses[s.num] === 'skipped' ? { border: '1px dashed var(--border-subtle)', background: 'rgba(255,255,255,0.02)', color: 'var(--text-muted)' } : {}}>
                  {stepStatuses[s.num] === 'skipped' ? '🚫' : s.icon}
                </div>
                <div className="workflow-step-label" style={getStepLabelStyle(s.num)}>{s.label}</div>
              </div>
              {idx < stepDetails.length - 1 && (
                <div className={getConnectorClass(s.num)} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="grid-2">
        {/* Left Column: Form Parameters */}
        <form className="card flex flex-col gap-md" onSubmit={runSimulation}>
          <div className="card-header">
            <h3 className="card-title">Trigger Simulator parameters</h3>
            <span className="card-subtitle">AI Qualification Intake</span>
          </div>

          <div className="form-group">
            <label className="form-label">Customer Profile</label>
            {loading ? (
              <div className="skeleton" style={{ height: '40px' }} />
            ) : (
              <select className="form-select" value={selectedContact} onChange={(e) => setSelectedContact(e.target.value)} disabled={isRunning}>
                {contacts.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                ))}
              </select>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Incoming Message Content</label>
            <textarea
              className="form-input"
              rows={4}
              placeholder="E.g., I saw your server specifications and I want to buy 10 racks urgently, send me a quote immediately."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={isRunning}
              required
              style={{ resize: 'none' }}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={isRunning || contacts.length === 0}>
            {isRunning ? 'Orchestrating Flow...' : (
              <span className="flex items-center gap-sm">
                <Play size={16} /> Run Automation Pipeline
              </span>
            )}
          </button>
        </form>

        {/* Right Column: Dynamic Log Outputs */}
        <div className="card flex flex-col gap-md" style={{ maxHeight: '420px', overflowY: 'auto' }}>
          <div className="card-header">
            <h3 className="card-title">Live Execution Logs</h3>
            {score !== null && (
              <div className={`status-badge ${qualified ? 'won' : 'lost'}`}>
                Score: {score}/100 {qualified ? '(Qualified)' : '(Nurturing)'}
              </div>
            )}
          </div>

          <div className="flex flex-col">
            {logs.map((log, i) => (
              <div key={i} className="workflow-log-item">
                <div className={`workflow-log-dot ${log.status}`} />
                <div style={{ flex: 1 }}>
                  <div className="flex justify-between items-center">
                    <span style={{ fontWeight: 600, fontSize: '0.8125rem' }}>{log.name}</span>
                    <span className="workflow-log-time">{log.timestamp}</span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{log.details}</p>
                </div>
              </div>
            ))}

            {autoReply && (
              <div className="card" style={{ marginTop: 'var(--space-md)', padding: 'var(--space-md)', border: '1px dashed var(--success)', background: 'rgba(16,185,129,0.02)' }}>
                <div className="flex items-center gap-sm" style={{ color: 'var(--success)', fontWeight: 600, fontSize: '0.8125rem', marginBottom: '4px' }}>
                  <Sparkles size={14} /> AI Dispatched Outbound Auto-Reply:
                </div>
                <p style={{ fontSize: '0.8125rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>"{autoReply}"</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
